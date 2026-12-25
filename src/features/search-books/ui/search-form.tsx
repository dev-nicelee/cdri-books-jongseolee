import {
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/shared/ui'
import { isBlankQuery } from '../model/search-params'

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
    <div className="flex w-[568px] max-w-full items-start gap-[16px] max-[768px]:w-full max-[768px]:gap-2">
      <form
        ref={fieldRef}
        className={`relative top-[-0.890625px] box-border flex min-h-[50px] w-[480px] max-w-[calc(100%-88px)] flex-col rounded-[100px] bg-light-gray has-[#search-history-list]:rounded-[24px] max-[768px]:top-0 max-[768px]:min-h-10 max-[768px]:min-w-0 max-[768px]:max-w-none max-[768px]:flex-1 ${
          pointerFocus
            ? 'focus-within:outline-none'
            : 'focus-within:outline-2 focus-within:outline-primary focus-within:outline-offset-2'
        }`}
        autoComplete="off"
        onSubmit={handleSubmit}
        onBlur={handleFieldBlur}
        onPointerDown={() => setPointerFocus(true)}
      >
        <div className="box-border flex min-h-[50px] items-center gap-[11px] pt-[10px] pr-0 pb-[10px] pl-[10px] max-[768px]:min-h-10 max-[768px]:gap-1.5 max-[768px]:px-3 max-[768px]:py-2">
          <label className="sr-only" htmlFor="book-search-query">
            검색어
          </label>
          <span
            className="inline-flex h-[30px] w-[30px] flex-none text-title max-[768px]:size-6 max-[768px]:[&>svg]:size-6"
            aria-hidden="true"
          >
            {/* Figma Icon 30×30. 원본 path는 없어 픽셀에 맞추고, ink 세로 중심을 입력 글자에 맞춤. */}
            <svg viewBox="0 0 30 30" width="30" height="30">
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
          </span>
          <input
            key={searchEntryKey}
            ref={inputRef}
            id="book-search-query"
            className="w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-[length:var(--font-caption-size)] font-[number:var(--font-caption-weight)] leading-[var(--font-caption-line)] text-black placeholder:text-subtitle focus-visible:outline-none max-[768px]:text-base max-[768px]:placeholder:text-sm"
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
      <div className="relative flex h-[50px] flex-none items-center max-[768px]:h-10">
        <Button
          id="detail-search-button"
          type="button"
          variant="outline"
          className="relative top-[0.61px] box-border !h-[35px] !min-h-[35px] !w-[72px] !rounded-8 !border !border-subtitle !bg-white !px-[10px] !py-[5px] !text-[length:var(--font-body2-size)] !font-[number:var(--font-body2-weight)] !leading-[var(--font-body2-line)] whitespace-nowrap !text-subtitle max-[768px]:top-0 max-[768px]:w-16! max-[768px]:border-divider! max-[768px]:px-2! max-[768px]:text-text! max-[768px]:after:absolute max-[768px]:after:-inset-y-1 max-[768px]:after:inset-x-0"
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
