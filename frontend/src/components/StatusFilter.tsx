import ui from '../styles/ui.module.css';
import { QUESTION_STATUS_LABELS, type QuestionStatus } from '../types/question';

export type StatusFilterValue = 'all' | QuestionStatus;

const STATUS_OPTIONS: Array<{ value: StatusFilterValue; label: string }> = [
  { value: 'all', label: 'Все статусы' },
  { value: 'new', label: QUESTION_STATUS_LABELS.new },
  { value: 'learning', label: QUESTION_STATUS_LABELS.learning },
  { value: 'reviewed', label: QUESTION_STATUS_LABELS.reviewed },
];

interface StatusFilterProps {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}

export default function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <label className={ui.field}>
      <span className={ui.fieldLabel}>Статус</span>
      <select
        className={ui.select}
        value={value}
        onChange={(event) => onChange(event.target.value as StatusFilterValue)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
