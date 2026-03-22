import SearchBar from './SearchBar';
import StatusFilter, { type StatusFilterValue } from './StatusFilter';

import styles from '../styles/FiltersBar.module.css';
import ui from '../styles/ui.module.css';

interface FiltersBarProps {
  search: string;
  status: StatusFilterValue;
  limit: number;
  isFetching: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilterValue) => void;
  onLimitChange: (value: number) => void;
}

export default function FiltersBar({
  search,
  status,
  limit,
  isFetching,
  onSearchChange,
  onStatusChange,
  onLimitChange,
}: FiltersBarProps) {
  return (
    <section className={`${ui.panel} ${styles.card}`}>
      <div className={styles.header}>
        <div className={styles.headerCopy}>
          <p className={ui.eyebrow}>Фильтры</p>
          <h2 className={ui.sectionTitle}>Найдите нужный вопрос</h2>
          <p className={ui.bodyText}>
            Поиск идёт по заголовку и заметке, а фильтры и пагинация уходят в API через query
            params.
          </p>
        </div>

        {isFetching && <span className={ui.helperPill}>Обновляем выборку...</span>}
      </div>

      <div className={styles.grid}>
        <SearchBar value={search} onChange={onSearchChange} />
        <StatusFilter value={status} onChange={onStatusChange} />

        <label className={ui.field}>
          <span className={ui.fieldLabel}>Лимит</span>
          <select
            className={ui.select}
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>
    </section>
  );
}
