import ui from '../styles/ui.module.css';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className={ui.field}>
      <span className={ui.fieldLabel}>Поиск</span>
      <input
        className={ui.input}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Поиск по заголовку и заметке"
      />
    </label>
  );
}
