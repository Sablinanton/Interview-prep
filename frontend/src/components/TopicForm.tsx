import { useState, type FormEvent } from 'react';

import styles from '../styles/TopicForm.module.css';
import ui from '../styles/ui.module.css';
import type { CreateTopicPayload } from '../types/topic';

interface TopicFormProps {
  onSubmit: (payload: CreateTopicPayload) => Promise<void>;
  isSubmitting: boolean;
  error: string | null;
}

export default function TopicForm({ onSubmit, isSubmitting, error }: TopicFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      setLocalError('Введите название темы.');
      return;
    }

    setLocalError(null);

    try {
      await onSubmit({
        title: normalizedTitle,
        description,
      });

      setTitle('');
      setDescription('');
    } catch {
      return;
    }
  };

  return (
    <section className={`${ui.panel} ${styles.card}`}>
      <div className={styles.header}>
        <p className={ui.eyebrow}>Новая тема</p>
        <h2 className={ui.sectionTitle}>Добавьте следующий блок подготовки</h2>
        <p className={ui.bodyText}>
          Формулируйте тему как крупный блок подготовки, а детали и подтемы раскладывайте уже во
          внутренние вопросы.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={ui.field}>
          <span className={ui.fieldLabel}>Название</span>
          <input
            className={ui.input}
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setLocalError(null);
            }}
            placeholder="Например, Frontend architecture"
            maxLength={255}
          />
        </label>

        <label className={ui.field}>
          <span className={ui.fieldLabel}>Описание</span>
          <textarea
            className={ui.textarea}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Что входит в тему, какие подпункты и где сейчас основные пробелы"
            rows={6}
          />
        </label>

        {(localError || error) && <p className={ui.error}>{localError || error}</p>}

        <button type="submit" className={ui.primaryButton} disabled={isSubmitting}>
          {isSubmitting ? 'Сохраняем...' : 'Создать тему'}
        </button>
      </form>
    </section>
  );
}
