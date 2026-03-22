import EmptyState from './EmptyState';
import TopicCard from './TopicCard';

import styles from '../styles/TopicList.module.css';
import type { Topic } from '../types/topic';

interface TopicListProps {
  topics: Topic[];
  deletingTopicId: number | null;
  onDelete: (topic: Topic) => void;
}

export default function TopicList({ topics, deletingTopicId, onDelete }: TopicListProps) {
  if (topics.length === 0) {
    return (
      <EmptyState
        eyebrow="Тем пока нет"
        title="Создайте первую тему и начните наполнять её вопросами."
        description="Форма слева уже готова: достаточно задать название крупного блока подготовки и при необходимости добавить описание."
      />
    );
  }

  return (
    <section className={styles.list}>
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          isDeleting={deletingTopicId === topic.id}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
