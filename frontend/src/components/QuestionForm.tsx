import { useEffect, useState, type FormEvent } from 'react';

import {
  QUESTION_STATUS_LABELS,
  QUESTION_STATUSES,
  type CreateQuestionPayload,
  type Question,
  type QuestionStatus,
} from '../types/question';
import styles from '../styles/QuestionForm.module.css';
import ui from '../styles/ui.module.css';

interface QuestionFormProps {
  topicId: number;
  question: Question | null;
  onSubmit: (payload: CreateQuestionPayload) => Promise<void>;
  onCancelEdit: () => void;
  isSubmitting: boolean;
  error: string | null;
}

export default function QuestionForm({
  topicId,
  question,
  onSubmit,
  onCancelEdit,
  isSubmitting,
  error,
}: QuestionFormProps) {
  const [title, setTitle] = useState(question?.title ?? '');
  const [note, setNote] = useState(question?.note ?? '');
  const [status, setStatus] = useState<QuestionStatus>(question?.status ?? 'new');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(question?.title ?? '');
    setNote(question?.note ?? '');
    setStatus(question?.status ?? 'new');
    setLocalError(null);
  }, [question]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      setLocalError('Введите заголовок вопроса.');
      return;
    }

    setLocalError(null);

    try {
      await onSubmit({
        title: normalizedTitle,
        note,
        status,
        topic_id: topicId,
      });
    } catch {
      return;
    }
  };

  return (
    <section className={`${ui.panel} ${styles.card}`}>
      <div className={styles.header}>
        <p className={ui.eyebrow}>{question ? 'Редактирование' : 'Новый вопрос'}</p>
        <h2 className={ui.sectionTitle}>
          {question ? 'Обновите вопрос' : 'Добавьте вопрос в тему'}
        </h2>
        <p className={ui.bodyText}>
          Держите формулировку короткой, а в заметке фиксируйте структуру ответа, примеры и слабые
          места.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>Заголовок</span>
          <input
            className={ui.input}
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setLocalError(null);
            }}
            placeholder="Например, Explain the event loop"
            maxLength={500}
          />
        </label>

        <label className={ui.field}>
          <span className={ui.fieldLabel}>Статус</span>
          <select
            className={ui.select}
            value={status}
            onChange={(event) => setStatus(event.target.value as QuestionStatus)}
          >
            {QUESTION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {QUESTION_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </label>

        <label className={ui.field}>
          <span className={ui.fieldLabel}>Заметка</span>
          <textarea
            className={ui.textarea}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Короткий конспект ответа, важные edge cases, примеры и что ещё нужно повторить"
            rows={8}
          />
        </label>

        {(localError || error) && <p className={ui.error}>{localError || error}</p>}

        <div className={styles.actions}>
          <button type="submit" className={ui.primaryButton} disabled={isSubmitting}>
            {isSubmitting
              ? question
                ? 'Сохраняем...'
                : 'Создаём...'
              : question
                ? 'Сохранить изменения'
                : 'Создать вопрос'}
          </button>

          {question && (
            <button
              type="button"
              className={ui.secondaryButton}
              onClick={onCancelEdit}
              disabled={isSubmitting}
            >
              Отмена
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
