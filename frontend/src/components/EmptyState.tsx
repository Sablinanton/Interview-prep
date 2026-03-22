import styles from '../styles/EmptyState.module.css';
import ui from '../styles/ui.module.css';

interface EmptyStateProps {
  eyebrow: string;
  title: string;
  description: string;
}

export default function EmptyState({ eyebrow, title, description }: EmptyStateProps) {
  return (
    <section className={`${ui.panel} ${styles.card}`}>
      <p className={ui.eyebrow}>{eyebrow}</p>
      <h2 className={ui.sectionTitle}>{title}</h2>
      <p className={ui.bodyText}>{description}</p>
    </section>
  );
}
