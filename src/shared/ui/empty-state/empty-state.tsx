import type { ReactNode } from 'react'
import styles from './empty-state.module.css'

type EmptyStateProps = {
  message: string
  illustration?: ReactNode
}

export function EmptyState({ message, illustration }: EmptyStateProps) {
  return (
    <div className={styles.empty} role="status">
      {illustration ?? <div className={styles.illustration} aria-hidden="true" />}
      <p className={styles.message}>{message}</p>
    </div>
  )
}
