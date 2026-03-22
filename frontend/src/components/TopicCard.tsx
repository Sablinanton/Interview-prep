import { Link } from 'react-router-dom';

import styles from '../styles/TopicCard.module.css';
import ui from '../styles/ui.module.css';
import type { Topic } from '../types/topic';

const topicDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
});

const getQuestionLabel = (count: number) => {
  if (count % 10 === 1 && count % 100 !== 11) {
    return 'вопрос';
  }

  if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) {
    return 'вопроса';
  }

  return 'вопросов';
};

interface TopicCardProps {
  topic: Topic;
  isDeleting: boolean;
  onDelete: (topic: Topic) => void;
}

export default function TopicCard({ topic, isDeleting, onDelete }: TopicCardProps) {
  return (
    <article className={`${ui.panel} ${styles.card}`}>
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <p className={ui.metaText}>
            {topicDateFormatter.format(new Date(topic.created_at))} · {topic.questions_count}{' '}
            {getQuestionLabel(topic.questions_count)}
          </p>
          <h2 className={ui.cardTitle}>{topic.title}</h2>
        </div>

        <span className={ui.countBadge}>{topic.questions_count}</span>
      </div>

      <p className={`${ui.bodyText} ${styles.description}`}>
        {topic.description || 'Описание пока не добавлено. Откройте тему и начните собирать вопросы.'}
      </p>

      <div className={styles.actions}>
        <Link className={ui.primaryButton} to={`/topics/${topic.id}`}>
          Открыть тему
        </Link>

        <button
          type="button"
          className={ui.secondaryButton}
          onClick={() => onDelete(topic)}
          disabled={isDeleting}
        >
          {isDeleting ? 'Удаляем...' : 'Удалить'}
        </button>
      </div>
    </article>
  );
}
