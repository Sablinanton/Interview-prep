import styles from '../styles/Pagination.module.css';
import ui from '../styles/ui.module.css';

interface PaginationProps {
  offset: number;
  limit: number;
  itemsCount: number;
  isFetching: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export default function Pagination({
  offset,
  limit,
  itemsCount,
  isFetching,
  onPrevious,
  onNext,
}: PaginationProps) {
  const hasPrevious = offset > 0;
  const hasNext = itemsCount === limit;
  const rangeStart = itemsCount === 0 ? 0 : offset + 1;
  const rangeEnd = offset + itemsCount;

  return (
    <div className={styles.row}>
      <p className={ui.metaText}>
        {itemsCount === 0 ? 'В текущей выборке пока нет вопросов.' : `Показаны ${rangeStart}-${rangeEnd} элементов`}
      </p>

      <div className={styles.actions}>
        <button
          type="button"
          className={ui.secondaryButton}
          onClick={onPrevious}
          disabled={!hasPrevious || isFetching}
        >
          Назад
        </button>

        <button
          type="button"
          className={ui.secondaryButton}
          onClick={onNext}
          disabled={!hasNext || isFetching}
        >
          Вперёд
        </button>
      </div>
    </div>
  );
}
