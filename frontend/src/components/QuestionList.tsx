import EmptyState from './EmptyState';
import QuestionCard from './QuestionCard';

import styles from '../styles/QuestionList.module.css';
import ui from '../styles/ui.module.css';
import type { Question, QuestionStatus } from '../types/question';
interface QuestionListProps {
  questions: Question[];
  isLoading: boolean;
  deletingQuestionId: number | null;
  statusUpdatingQuestionId: number | null;
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
  onStatusChange: (question: Question, status: QuestionStatus) => void;
}

export default function QuestionList({
  questions,
  isLoading,
  deletingQuestionId,
  statusUpdatingQuestionId,
  onEdit,
  onDelete,
  onStatusChange,
}: QuestionListProps) {
  if (isLoading) {
    return (
      <section className={`${ui.panel} ${ui.loadingPanel}`}>
        <div className={ui.spinner} />
        <p className={ui.bodyText}>Загружаем вопросы...</p>
      </section>
    );
  }

  if (questions.length === 0) {
    return (
      <EmptyState
        eyebrow="Пусто"
        title="По текущим фильтрам вопросов не найдено."
        description="Измените строку поиска, статус или лимит. Если тема новая, просто добавьте первый вопрос через форму слева."
      />
    );
  }

  return (
    <section className={styles.list}>
      {questions.map((question) => {
        const isDeleting = deletingQuestionId === question.id;
        const isUpdatingStatus = statusUpdatingQuestionId === question.id;

        return (
          <QuestionCard
            key={question.id}
            question={question}
            isDeleting={isDeleting}
            isStatusUpdating={isUpdatingStatus}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        );
      })}
    </section>
  );
}
