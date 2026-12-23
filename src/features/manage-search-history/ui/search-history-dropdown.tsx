import styles from './search-history-dropdown.module.css'

type SearchHistoryDropdownProps = {
  items: string[]
  onSelect: (query: string) => void
  onRemove: (query: string) => void
}

export function SearchHistoryDropdown({
  items,
  onSelect,
  onRemove,
}: SearchHistoryDropdownProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <ul className={styles.list} aria-label="검색 기록">
      {items.map((item) => (
        <li key={item} className={styles.item}>
          <button
            type="button"
            className={styles.query}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onSelect(item)}
          >
            {item}
          </button>
          <button
            type="button"
            className={styles.remove}
            aria-label={`${item} 검색 기록 삭제`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onRemove(item)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}
