import styles from '../styles/QuestionCard.module.css';
import ui from '../styles/ui.module.css';
import {
  QUESTION_STATUS_LABELS,
  QUESTION_STATUSES,
  type Question,
  type QuestionStatus,
} from '../types/question';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const STATUS_CLASSNAMES: Record<QuestionStatus, string> = {
  new: ui.statusNew,
  learning: ui.statusLearning,
  reviewed: ui.statusReviewed,
};

interface QuestionCardProps {
  question: Question;
  isDeleting: boolean;
  isStatusUpdating: boolean;
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
  onStatusChange: (question: Question, status: QuestionStatus) => void;
}

export default function QuestionCard({
  question,
  isDeleting,
  isStatusUpdating,
  onEdit,
  onDelete,
  onStatusChange,
}: QuestionCardProps) {
  return (
    <article className={`${ui.panel} ${styles.card}`}>
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <p className={ui.metaText}>
            Создан {dateFormatter.format(new Date(question.created_at))} · Обновлён{' '}
            {dateFormatter.format(new Date(question.updated_at))}
          </p>
          <h3 className={ui.cardTitle}>{question.title}</h3>
        </div>

        <span className={`${ui.statusBadge} ${STATUS_CLASSNAMES[question.status]}`}>
          {QUESTION_STATUS_LABELS[question.status]}
        </span>
      </div>

      <p className={`${ui.bodyText} ${styles.note}`}>
        {question.note ||
          'Заметка пока не добавлена. Здесь можно хранить краткий ответ, edge cases и подсказки.'}
      </p>

      <div className={styles.footer}>
        <label className={styles.statusField}>
          <span className={styles.statusFieldLabel}>Статус</span>
          <select
            className={`${ui.select} ${styles.statusSelect}`}
            value={question.status}
            onChange={(event) => onStatusChange(question, event.target.value as QuestionStatus)}
            disabled={isDeleting || isStatusUpdating}
          >
            {QUESTION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {QUESTION_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.actions}>
          <button
            type="button"
            className={ui.secondaryButton}
            onClick={() => onEdit(question)}
            disabled={isDeleting || isStatusUpdating}
          >
            Редактировать
          </button>

          <button
            type="button"
            className={ui.secondaryButton}
            onClick={() => onDelete(question)}
            disabled={isDeleting || isStatusUpdating}
          >
            {isDeleting ? 'Удаляем...' : 'Удалить'}
          </button>
        </div>
      </div>
    </article>
  );
}
