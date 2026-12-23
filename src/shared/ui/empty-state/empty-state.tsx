import iconBook from './icon-book.png'
import styles from './empty-state.module.css'

type EmptyStateProps = {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className={styles.empty} role="status">
      <img
        className={styles.illustration}
        src={iconBook}
        alt=""
        width={80}
        height={80}
      />
      <p className={styles.message}>{message}</p>
    </div>
  )
}
