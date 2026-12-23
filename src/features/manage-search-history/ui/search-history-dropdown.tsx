import styles from './search-history-dropdown.module.css'

type SearchHistoryDropdownProps = {
  items: string[]
  onSelect: (query: string) => void
  onRemove: (query: string) => void
  onEscape?: () => void
}

export function SearchHistoryDropdown({
  items,
  onSelect,
  onRemove,
  onEscape,
}: SearchHistoryDropdownProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <ul
      id="search-history-list"
      className={styles.list}
      aria-label="검색 기록"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onEscape?.()
        }
      }}
    >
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
            {/* Figma close Union 16×16. 원본 path는 없어 선 굵기 1.8·round 끝으로 픽셀을 맞춤. */}
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                d="M1 1 15 15M15 1 1 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  )
}
