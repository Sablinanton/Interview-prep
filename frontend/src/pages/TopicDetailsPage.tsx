import axios from 'axios';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { getApiErrorMessage } from '../api/client';
import { createQuestion, deleteQuestion, getQuestions, updateQuestion } from '../api/questions';
import { getTopicById } from '../api/topics';
import FiltersBar from '../components/FiltersBar';
import Pagination from '../components/Pagination';
import { useCurrentUser } from '../components/ProtectedRoute';
import QuestionForm from '../components/QuestionForm';
import QuestionList from '../components/QuestionList';
import { type StatusFilterValue } from '../components/StatusFilter';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import pageStyles from '../styles/TopicDetailsPage.module.css';
import ui from '../styles/ui.module.css';
import { removeAccessToken } from '../utils/auth';
import type {
  CreateQuestionPayload,
  Question,
  QuestionStatus,
  UpdateQuestionPayload,
} from '../types/question';

export default function TopicDetailsPage() {
  const { id } = useParams();
  const topicId = Number(id);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { currentUser } = useCurrentUser();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilterValue>('all');
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionFormError, setQuestionFormError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  const normalizedSearch = useDebouncedValue(search.trim(), 300);
  const normalizedStatus = status === 'all' ? undefined : status;

  const questionsQueryKey = useMemo(
    () => ['questions', topicId, normalizedSearch, normalizedStatus, limit, offset],
    [topicId, normalizedSearch, normalizedStatus, limit, offset],
  );

  const topicQuery = useQuery({
    queryKey: ['topic', topicId],
    queryFn: () => getTopicById(topicId),
    enabled: Number.isInteger(topicId) && topicId > 0,
  });

  const {
    data: questions = [],
    isLoading: isQuestionsLoading,
    isFetching: isQuestionsFetching,
  } = useQuery({
    queryKey: questionsQueryKey,
    queryFn: () =>
      getQuestions({
        topic_id: topicId,
        status: normalizedStatus,
        search: normalizedSearch || undefined,
        limit,
        offset,
      }),
    enabled: Number.isInteger(topicId) && topicId > 0,
    placeholderData: keepPreviousData,
  });

  const invalidateQuestionData = async (withTopicsList: boolean) => {
    await queryClient.invalidateQueries({ queryKey: ['questions', topicId] });
    await queryClient.invalidateQueries({ queryKey: ['topic', topicId] });

    if (withTopicsList) {
      await queryClient.invalidateQueries({ queryKey: ['topics'] });
    }
  };

  const resetForm = () => {
    setEditingQuestion(null);
    setQuestionFormError(null);
    setFormKey((currentKey) => currentKey + 1);
  };

  const createQuestionMutation = useMutation({
    mutationFn: createQuestion,
    onSuccess: async () => {
      setOffset(0);
      resetForm();
      await invalidateQuestionData(true);
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: ({
      questionId: currentQuestionId,
      payload,
    }: {
      questionId: number;
      payload: UpdateQuestionPayload;
    }) => updateQuestion(currentQuestionId, payload),
    onSuccess: async () => {
      resetForm();
      await invalidateQuestionData(false);
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: async (_, deletedQuestionId) => {
      if (editingQuestion?.id === deletedQuestionId) {
        resetForm();
      }

      if (questions.length === 1 && offset > 0) {
        setOffset((currentOffset) => Math.max(0, currentOffset - limit));
      }

      await invalidateQuestionData(true);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      questionId: currentQuestionId,
      nextStatus,
    }: {
      questionId: number;
      nextStatus: QuestionStatus;
    }) => updateQuestion(currentQuestionId, { status: nextStatus }),
    onSuccess: async () => {
      await invalidateQuestionData(false);
    },
  });

  if (!Number.isInteger(topicId) || topicId <= 0) {
    return (
      <main className={ui.stateShell}>
        <section className={`${ui.panel} ${ui.loadingPanel}`}>
          <p className={ui.error}>Некорректный идентификатор темы.</p>
          <Link to="/topics" className={ui.primaryButton}>
            Вернуться к темам
          </Link>
        </section>
      </main>
    );
  }

  const handleQuestionSubmit = async (payload: CreateQuestionPayload) => {
    try {
      setQuestionFormError(null);

      if (editingQuestion) {
        await updateQuestionMutation.mutateAsync({
          questionId: editingQuestion.id,
          payload: {
            title: payload.title,
            note: payload.note,
            status: payload.status,
          },
        });
        return;
      }

      await createQuestionMutation.mutateAsync(payload);
    } catch (requestError) {
      setQuestionFormError(getApiErrorMessage(requestError, 'Не удалось сохранить вопрос.'));
      throw requestError;
    }
  };

  const handleDeleteQuestion = async (question: Question) => {
    const shouldDelete = window.confirm(`Удалить вопрос "${question.title}"?`);

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteQuestionMutation.mutateAsync(question.id);
    } catch (requestError) {
      setQuestionFormError(getApiErrorMessage(requestError, 'Не удалось удалить вопрос.'));
    }
  };

  const handleStatusChange = async (question: Question, nextStatus: QuestionStatus) => {
    if (question.status === nextStatus) {
      return;
    }

    try {
      await updateStatusMutation.mutateAsync({
        questionId: question.id,
        nextStatus,
      });
    } catch (requestError) {
      setQuestionFormError(getApiErrorMessage(requestError, 'Не удалось обновить статус.'));
    }
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setOffset(0);
  };

  const handleStatusFilterChange = (value: StatusFilterValue) => {
    setStatus(value);
    setOffset(0);
  };

  const handleLimitChange = (value: number) => {
    setLimit(value);
    setOffset(0);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionFormError(null);
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleLogout = () => {
    queryClient.clear();
    removeAccessToken();
    navigate('/login', { replace: true });
  };

  const isQuestionFormSubmitting = createQuestionMutation.isPending || updateQuestionMutation.isPending;

  let topicErrorMessage: string | null = null;

  if (axios.isAxiosError(topicQuery.error) && topicQuery.error.response?.status === 404) {
    topicErrorMessage = 'Тема не найдена.';
  } else if (topicQuery.error) {
    topicErrorMessage = getApiErrorMessage(topicQuery.error, 'Не удалось загрузить тему.');
  }

  return (
    <main className={pageStyles.page}>
      <section className={pageStyles.header}>
        <div className={pageStyles.headerContent}>
          <p className={ui.eyebrow}>Детали темы</p>
          <h1 className={ui.pageTitle}>{topicQuery.data?.title || 'Детали темы'}</h1>
          <p className={ui.bodyText}>
            {currentUser.username} управляет вопросами, статусами и заметками внутри выбранной темы.
          </p>
        </div>

        <div className={pageStyles.headerActions}>
          <Link className={ui.secondaryButton} to="/topics">
            К темам
          </Link>
          <button type="button" className={ui.secondaryButton} onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </section>

      {topicErrorMessage ? (
        <section className={`${ui.panel} ${ui.loadingPanel}`}>
          <p className={ui.error}>{topicErrorMessage}</p>
        </section>
      ) : topicQuery.isLoading ? (
        <section className={`${ui.panel} ${ui.loadingPanel}`}>
          <div className={ui.spinner} />
          <p className={ui.bodyText}>Загружаем тему...</p>
        </section>
      ) : (
        <>
          <section className={`${ui.panel} ${pageStyles.hero}`}>
            <div className={pageStyles.heroContent}>
              <p className={ui.eyebrow}>Тема</p>
              <h2 className={ui.sectionTitle}>{topicQuery.data?.title}</h2>
              <p className={ui.bodyText}>
                {topicQuery.data?.description ||
                  'Описание отсутствует. Сфокусируйтесь на вопросах и заметках.'}
              </p>
            </div>

            <div className={pageStyles.heroMeta}>
              <span className={ui.countBadge}>{topicQuery.data?.questions_count ?? 0}</span>
              <p className={ui.metaText}>вопросов в теме</p>
            </div>
          </section>

          <div className={pageStyles.layout}>
            <aside className={pageStyles.sidebar}>
              <QuestionForm
                key={editingQuestion ? `edit-${editingQuestion.id}` : `create-${formKey}`}
                topicId={topicId}
                question={editingQuestion}
                onSubmit={handleQuestionSubmit}
                onCancelEdit={handleCancelEdit}
                isSubmitting={isQuestionFormSubmitting}
                error={questionFormError}
              />
            </aside>

            <section className={pageStyles.content}>
              <FiltersBar
                search={search}
                status={status}
                limit={limit}
                isFetching={isQuestionsFetching}
                onSearchChange={handleSearchChange}
                onStatusChange={handleStatusFilterChange}
                onLimitChange={handleLimitChange}
              />

              <section className={pageStyles.listSection}>
                <Pagination
                  offset={offset}
                  limit={limit}
                  itemsCount={questions.length}
                  isFetching={isQuestionsFetching}
                  onPrevious={() =>
                    setOffset((currentOffset) => Math.max(0, currentOffset - limit))
                  }
                  onNext={() => setOffset((currentOffset) => currentOffset + limit)}
                />

                <QuestionList
                  questions={questions}
                  isLoading={isQuestionsLoading}
                  deletingQuestionId={
                    deleteQuestionMutation.isPending ? deleteQuestionMutation.variables ?? null : null
                  }
                  statusUpdatingQuestionId={
                    updateStatusMutation.isPending
                      ? updateStatusMutation.variables?.questionId ?? null
                      : null
                  }
                  onEdit={handleEditQuestion}
                  onDelete={handleDeleteQuestion}
                  onStatusChange={handleStatusChange}
                />
              </section>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
