import {
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import { tv } from '@/shared/lib'
import { Button } from '@/shared/ui'
import { isBlankQuery } from '../model/search-params'

const searchField = tv({
  base: 'box-border flex min-h-search min-w-0 flex-1 flex-col rounded-search bg-light-gray has-aria-expanded:rounded-panel tablet:no-locl max-tablet:min-h-10',
  variants: {
    pointerFocus: {
      true: 'focus-within:outline-none',
      false: 'focus-within:outline-2 focus-within:outline-primary focus-within:outline-offset-2',
    },
  },
})

type SearchFormProps = {
  initialQuery?: string
  onSearch: (query: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onDetailSearch?: () => void
  historySlot?: ReactNode
  detailSlot?: ReactNode
}

export function SearchForm({
  initialQuery = '',
  onSearch,
  onFocus,
  onBlur,
  onDetailSearch,
  historySlot,
  detailSlot,
}: SearchFormProps) {
  // 같은 조건을 다시 제출해도 방문 기록이 바뀌면 입력란만 새로 시작한다.
  const { key: searchEntryKey } = useLocation()
  const [pointerFocus, setPointerFocus] = useState(false)
  const composingRef = useRef(false)
  const fieldRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = inputRef.current?.value.trim() ?? ''
    if (composingRef.current || isBlankQuery(query)) {
      return
    }
    onSearch(query)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    setPointerFocus(false)

    if (event.key === 'Enter' && event.nativeEvent.isComposing) {
      event.preventDefault()
      composingRef.current = true
      return
    }

    if (event.key === 'Escape' && historySlot) {
      event.preventDefault()
      onBlur?.()
      return
    }

    if (event.key === 'ArrowDown' && historySlot) {
      const firstHistoryButton =
        fieldRef.current?.querySelector<HTMLButtonElement>(
          '#search-history-list button',
        )
      if (firstHistoryButton) {
        event.preventDefault()
        firstHistoryButton.focus()
      }
    }
  }

  const handleFieldBlur = (event: FocusEvent<HTMLFormElement>) => {
    const next = event.relatedTarget
    if (next instanceof Node && fieldRef.current?.contains(next)) {
      return
    }
    setPointerFocus(false)
    onBlur?.()
  }

  const closeHistoryAndFocusInput = () => {
    inputRef.current?.focus()
    onBlur?.()
  }

  return (
    <div className="flex w-full items-start gap-4 max-tablet:gap-2">
      <form
        ref={fieldRef}
        className={searchField({ pointerFocus })}
        autoComplete="off"
        onSubmit={handleSubmit}
        onBlur={handleFieldBlur}
        onPointerDown={() => setPointerFocus(true)}
      >
        <div className="box-border flex min-h-search items-center gap-2.75 py-2.5 pr-0 pl-2.5 max-tablet:min-h-10 max-tablet:gap-1.5 max-tablet:px-3 max-tablet:py-2">
          <label className="sr-only" htmlFor="book-search-query">
            검색어
          </label>
          <button
            type="submit"
            aria-label="검색"
            className="-m-2 inline-flex flex-none cursor-pointer rounded-full p-2 text-title focus-visible:outline-2 focus-visible:outline-primary max-tablet:*:size-6"
          >
            {/* 검색 아이콘의 시각적 중심을 입력 글자에 맞춘다. */}
            <svg aria-hidden="true" viewBox="0 0 30 30" width="30" height="30">
              <circle
                cx="13.9"
                cy="14.9"
                r="7.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M19.4 20.4 23.8 24.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <input
            key={searchEntryKey}
            ref={inputRef}
            id="book-search-query"
            className="w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-caption text-black tablet:pt-0.5 placeholder:text-subtitle focus-visible:outline-none max-tablet:text-base max-tablet:placeholder:text-sm"
            autoComplete="off"
            defaultValue={initialQuery}
            placeholder="검색어를 입력하세요"
            aria-controls={historySlot ? 'search-history-list' : undefined}
            aria-expanded={historySlot ? true : undefined}
            onKeyDown={handleKeyDown}
            onFocus={onFocus}
            onCompositionStart={() => {
              composingRef.current = true
            }}
            onCompositionEnd={() => {
              composingRef.current = false
            }}
          />
        </div>
        {historySlot ? (
          <div
            className="w-full"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                closeHistoryAndFocusInput()
              }
            }}
          >
            {historySlot}
          </div>
        ) : null}
      </form>
      <div className="relative flex h-search flex-none items-center max-tablet:h-10">
        <Button
          id="detail-search-button"
          type="button"
          variant="outline"
          className="relative mt-2.25 self-start h-8.75 min-h-8.75 w-18 border-subtitle px-2.5 py-1.25 whitespace-nowrap text-subtitle max-tablet:mt-0 max-tablet:self-center max-tablet:w-16 max-tablet:border-divider max-tablet:px-2 max-tablet:text-text max-tablet:after:absolute max-tablet:after:-inset-y-1 max-tablet:after:inset-x-0"
          aria-expanded={Boolean(detailSlot)}
          aria-controls="detail-search-dialog"
          aria-haspopup="dialog"
          onClick={onDetailSearch}
        >
          상세검색
        </Button>
        {detailSlot}
      </div>
    </div>
  )
}
