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
      className="m-0 box-border w-full list-none rounded-b-panel bg-light-gray pt-3.75 pr-6.25 pb-6 pl-12.75 max-tablet:pt-1 max-tablet:pr-3 max-tablet:pb-4 max-tablet:pl-4"
      aria-label="검색 기록"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onEscape?.()
        }
      }}
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex h-6 items-center justify-between gap-3 tablet:not-first:mt-4 max-tablet:h-10"
        >
          <button
            type="button"
            className="min-w-0 flex-1 cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left text-caption text-ellipsis whitespace-nowrap text-subtitle max-tablet:h-full max-tablet:text-text"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onSelect(item)}
          >
            {item}
          </button>
          <button
            type="button"
            className="inline-flex size-6 flex-none cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-black max-tablet:size-10"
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
