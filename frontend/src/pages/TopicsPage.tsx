import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getApiErrorMessage } from '../api/client';
import { createTopic, deleteTopic, getTopics } from '../api/topics';
import TopicForm from '../components/TopicForm';
import TopicList from '../components/TopicList';
import { useCurrentUser } from '../components/ProtectedRoute';
import pageStyles from '../styles/DashboardPage.module.css';
import ui from '../styles/ui.module.css';
import { removeAccessToken } from '../utils/auth';
import type { CreateTopicPayload, Topic } from '../types/topic';

export default function TopicsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { currentUser } = useCurrentUser();

  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const {
    data: topics = [],
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['topics'],
    queryFn: getTopics,
  });

  const createTopicMutation = useMutation({
    mutationFn: createTopic,
    onSuccess: async () => {
      setFormError(null);
      await queryClient.invalidateQueries({ queryKey: ['topics'] });
    },
  });

  const deleteTopicMutation = useMutation({
    mutationFn: deleteTopic,
    onSuccess: async () => {
      setListError(null);
      await queryClient.invalidateQueries({ queryKey: ['topics'] });
    },
  });

  const handleCreateTopic = async (payload: CreateTopicPayload) => {
    try {
      await createTopicMutation.mutateAsync(payload);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, 'Не удалось создать тему.'));
      throw requestError;
    }
  };

  const handleDeleteTopic = async (topic: Topic) => {
    const shouldDelete = window.confirm(
      `Удалить тему "${topic.title}"? Все связанные вопросы тоже будут удалены.`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await deleteTopicMutation.mutateAsync(topic.id);
    } catch (requestError) {
      setListError(getApiErrorMessage(requestError, 'Не удалось удалить тему.'));
    }
  };

  const handleLogout = () => {
    queryClient.clear();
    removeAccessToken();
    navigate('/login', { replace: true });
  };

  return (
    <main className={pageStyles.page}>
      <section className={pageStyles.header}>
        <div className={pageStyles.headerContent}>
          <p className={ui.eyebrow}>Dashboard</p>
          <h1 className={ui.pageTitle}>Темы подготовки</h1>
          <p className={ui.bodyText}>
            {currentUser.username} ({currentUser.email}) управляет списком тем и количеством вопросов
            по каждой из них.
          </p>
        </div>

        <button type="button" className={ui.secondaryButton} onClick={handleLogout}>
          Выйти
        </button>
      </section>

      <div className={pageStyles.layout}>
        <aside className={pageStyles.sidebar}>
          <TopicForm
            onSubmit={handleCreateTopic}
            isSubmitting={createTopicMutation.isPending}
            error={formError}
          />
        </aside>

        <section className={pageStyles.content}>
          <div className={pageStyles.sectionHeader}>
            <div className={pageStyles.sectionHeaderCopy}>
              <p className={ui.eyebrow}>Список тем</p>
              <h2 className={ui.sectionTitle}>Ваши текущие направления</h2>
              <p className={ui.bodyText}>
                Карточки показывают количество вопросов и помогают быстро перейти в нужный блок.
              </p>
            </div>
            {(isLoading || isFetching) && <span className={ui.helperPill}>Синхронизация...</span>}
          </div>

          {listError && <p className={ui.error}>{listError}</p>}

          {isLoading ? (
            <section className={`${ui.panel} ${ui.loadingPanel}`}>
              <div className={ui.spinner} />
              <p className={ui.bodyText}>Загружаем темы...</p>
            </section>
          ) : (
            <TopicList
              topics={topics}
              deletingTopicId={
                deleteTopicMutation.isPending ? deleteTopicMutation.variables ?? null : null
              }
              onDelete={handleDeleteTopic}
            />
          )}
        </section>
      </div>
    </main>
  );
}
