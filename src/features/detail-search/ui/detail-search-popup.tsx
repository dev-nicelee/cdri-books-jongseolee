import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '@/shared/ui'
import {
  DETAIL_SEARCH_OPTIONS,
  toBookSearchTarget,
  type DetailSearchField,
} from '../model/target'
import type { BookSearchTarget } from '@/entities/book'

type DetailSearchPopupProps = {
  onClose: () => void
  onSearch: (query: string, target: BookSearchTarget) => void
}

function getFocusable(dialog: HTMLElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>(
      'button, input, [href], [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => !element.hasAttribute('disabled'))
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const [field, setField] = useState<DetailSearchField>('title')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const selectedLabel =
    DETAIL_SEARCH_OPTIONS.find((option) => option.value === field)?.label ?? '제목'
  const choices = DETAIL_SEARCH_OPTIONS.filter((option) => option.value !== field)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = query.trim()
    if (!nextQuery) {
      return
    }
    onSearch(nextQuery, toBookSearchTarget(field))
  }

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      if (menuOpen) {
        setMenuOpen(false)
        return
      }
      onClose()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    const focusable = getFocusable(dialog)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (!first || !last) {
      return
    }

    if (event.shiftKey && active === first) {
      event.preventDefault()
      last.focus()
      return
    }

    if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={dialogRef}
      id="detail-search-dialog"
      className="absolute top-full left-1/2 z-[3] box-border h-[160px] w-[360px] -translate-x-1/2 rounded-[8px] bg-white px-[24px] pt-[48px] pb-[24px] shadow-[0px_4px_14px_6px_rgba(151,151,151,0.15)] max-[768px]:right-0 max-[768px]:left-auto max-[768px]:h-auto max-[768px]:min-h-[160px] max-[768px]:w-[min(360px,calc(100vw-32px))] max-[768px]:translate-x-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-search-title"
      onKeyDown={handleDialogKeyDown}
    >
      <h2 id="detail-search-title" className="sr-only">
        상세 검색
      </h2>
      <button
        type="button"
        className="absolute top-[20px] right-[8px] inline-flex h-[20px] w-[20px] cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ui-gray focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]"
        aria-label="상세 검색 닫기"
        onClick={onClose}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path
            d="M5 5 15 15M15 5 5 15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <form
        className="flex w-[312px] flex-col gap-[16px] max-[768px]:w-full"
        autoComplete="off"
        onSubmit={handleSubmit}
      >
        <div className="flex h-[36px] w-[312px] items-stretch gap-[4px] max-[768px]:w-full">
          <div
            className="relative z-[2] h-[36px] w-[100px] flex-none"
            onBlur={(event) => {
              const next = event.relatedTarget
              if (next instanceof Node && event.currentTarget.contains(next)) {
                return
              }
              setMenuOpen(false)
            }}
          >
            <button
              type="button"
              className="box-border flex h-[36px] w-[100px] cursor-pointer items-center justify-between border-0 border-b border-divider bg-transparent pt-[2px] pr-[6px] pb-0 pl-[8px] text-[14px] leading-[17px] font-bold text-title focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]"
              role="combobox"
              aria-label="검색 조건"
              aria-expanded={menuOpen}
              aria-controls="detail-search-options"
              aria-haspopup="listbox"
              onClick={() => setMenuOpen((open) => !open)}
              onKeyDown={(event) => {
                if (
                  event.key === 'ArrowDown' ||
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault()
                  setMenuOpen(true)
                }
              }}
            >
              <span>{selectedLabel}</span>
              <svg
                className="inline-flex h-[20px] w-[20px] flex-none text-ui-gray"
                viewBox="0 0 20 20"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  d="M4.75 7.5 10 12.5 15.25 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {menuOpen ? (
              <ul
                id="detail-search-options"
                className="absolute top-[42px] left-0 z-[4] box-border m-0 h-[60px] w-[100px] list-none overflow-hidden bg-white p-0 shadow-[0px_0px_4px_rgba(0,0,0,0.25)]"
                role="listbox"
                aria-label="검색 조건"
              >
                {choices.map((option) => (
                  <li key={option.value} role="presentation">
                    <button
                      type="button"
                      className="box-border flex h-[30px] w-[100px] cursor-pointer items-center border-0 bg-transparent px-[8px] text-left text-[14px] leading-[22px] font-medium text-subtitle focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]"
                      role="option"
                      aria-selected="false"
                      onClick={() => {
                        setField(option.value)
                        setMenuOpen(false)
                      }}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <label className="flex h-[36px] w-[208px] flex-none max-[768px]:w-auto max-[768px]:min-w-0 max-[768px]:flex-1">
            <span className="sr-only">상세 검색어</span>
            <input
              className="box-border h-[36px] w-[208px] border-0 border-b border-primary bg-transparent p-0 pl-[10px] text-[length:var(--font-caption-medium-size)] font-[number:var(--font-weight-medium)] leading-[var(--font-caption-medium-line)] text-title placeholder:text-[14px] placeholder:leading-[22px] placeholder:font-medium placeholder:text-subtitle focus-visible:outline-none max-[768px]:w-auto max-[768px]:min-w-0 max-[768px]:flex-1"
              autoComplete="off"
              value={query}
              placeholder="검색어 입력"
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        <Button
          type="submit"
          variant="primary"
          className="box-border !h-[36px] !min-h-[36px] !w-[312px] !rounded-[8px] !px-[10px] !py-[5px] !text-[14px] !leading-[22px] !font-medium max-[768px]:!w-full"
        >
          검색하기
        </Button>
      </form>
    </div>
  )
}
