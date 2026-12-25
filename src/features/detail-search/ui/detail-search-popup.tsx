import {
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Button } from '@/shared/ui'
import { DetailSearchSheet } from './detail-search-sheet'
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

// WebKit에서는 CSS보다 모듈이 먼저 실행될 수 있어 토큰을 읽은 뒤에만 구독 대상을 저장한다.
let mobile: MediaQueryList | undefined

function mobileQuery() {
  if (!mobile) {
    const tablet = getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-tablet').trim()
    if (tablet) mobile = window.matchMedia?.(`(width < ${tablet})`)
  }
  return mobile
}

function subscribeToWidth(notify: () => void) {
  const subscribe = () => {
    mobileQuery()?.addEventListener('change', notify)
    notify()
  }
  const query = mobileQuery()
  if (query) query.addEventListener('change', notify)
  else window.addEventListener('load', subscribe, { once: true })

  return () => {
    window.removeEventListener('load', subscribe)
    mobile?.removeEventListener('change', notify)
  }
}

function isMobile() {
  return mobileQuery()?.matches ?? false
}

function getFocusable(dialog: HTMLElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>(
      'button, input, [href], [tabindex]',
    ),
  ].filter((element) => element.tabIndex >= 0 && !element.hasAttribute('disabled'))
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const showSheet = useSyncExternalStore(subscribeToWidth, isMobile)
  const [field, setField] = useState<DetailSearchField>('title')
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState<{ activeIndex?: number } | null>(null)
  const selectRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const selectedLabel =
    DETAIL_SEARCH_OPTIONS.find((option) => option.value === field)?.label ?? '제목'
  const choices = DETAIL_SEARCH_OPTIONS.filter((option) => option.value !== field)
  const activeOption =
    menu?.activeIndex === undefined ? undefined : choices[menu.activeIndex]

  const closeMenu = () => {
    setMenu(null)
    selectRef.current?.focus()
  }

  const chooseField = (value: DetailSearchField) => {
    setField(value)
    closeMenu()
  }

  const handleSelectKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const start = menu?.activeIndex ?? (step === 1 ? -1 : choices.length)
      const activeIndex = Math.max(0, Math.min(start + step, choices.length - 1))
      setMenu({ activeIndex })
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (activeOption) {
        chooseField(activeOption.value)
      } else {
        setMenu({ activeIndex: 0 })
      }
    }
  }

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
      if (menu) {
        closeMenu()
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

  if (showSheet) {
    return (
      <DetailSearchSheet
        field={field}
        query={query}
        onFieldChange={setField}
        onQueryChange={setQuery}
        onSubmit={handleSubmit}
        onClose={onClose}
      />
    )
  }

  // SearchBox의 버튼 래퍼는 (496, 52.89), 팝업은 두 상태 모두 (354, 111)에서 시작한다.
  return (
    <div
      ref={dialogRef}
      id="detail-search-dialog"
      className="absolute top-full left-1/2 z-3 box-border h-40 w-90 -translate-x-1/2 rounded-8 bg-white px-6 py-9 contain-paint shadow-popup mt-2.25 ml-0.5"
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
        className="absolute top-2 right-2 inline-flex size-5 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ui-gray focus-visible:rounded-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2"
        aria-label="상세 검색 닫기"
        onClick={onClose}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path
            d="M14.6582 4.16666L9.99984 8.82499L5.3415 4.16666L4.1665 5.34166L8.82484 9.99999L4.1665 14.6583L5.3415 15.8333L9.99984 11.175L14.6582 15.8333L15.8332 14.6583L11.1748 9.99999L15.8332 5.34166L14.6582 4.16666Z"
            fill="currentColor"
          />
        </svg>
      </button>
      <form
        className="flex w-78 flex-col gap-4"
        autoComplete="off"
        onSubmit={handleSubmit}
      >
        <div className="flex h-control-md w-78 items-stretch gap-1">
          <div
            className="relative z-2 h-control-md w-25 flex-none"
            onBlur={(event) => {
              const next = event.relatedTarget
              if (next instanceof Node && event.currentTarget.contains(next)) {
                return
              }
              setMenu(null)
            }}
          >
            <button
              ref={selectRef}
              type="button"
              className="box-border flex h-control-md w-25 cursor-pointer items-center justify-between border-0 border-b border-divider bg-transparent pt-px pr-1 pb-0 pl-2 text-body2-bold leading-5 text-title focus-visible:rounded-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2"
              role="combobox"
              aria-label="검색 조건"
              aria-expanded={menu !== null}
              aria-controls={menu ? 'detail-search-options' : undefined}
              aria-activedescendant={
                activeOption ? `detail-option-${activeOption.value}` : undefined
              }
              aria-haspopup="listbox"
              onClick={() => setMenu(menu ? null : {})}
              onKeyDown={handleSelectKeyDown}
            >
              <span className="relative top-px">{selectedLabel}</span>
              <svg
                className="inline-flex size-5 flex-none text-ui-gray"
                viewBox="0 0 20 20"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  d="M5.5 8L9.25 11.75L13 8L14.5 8.75L9.25 14L4 8.75L5.5 8Z"
                  fill="currentColor"
                />
              </svg>
            </button>
            {menu ? (
              <ul
                id="detail-search-options"
                className="absolute top-10.5 left-0 z-4 box-border m-0 h-15 w-25 list-none overflow-hidden bg-white p-0 shadow-menu"
                role="listbox"
                aria-label="검색 조건"
              >
                {choices.map((option) => (
                  <li key={option.value} role="presentation">
                    <button
                      type="button"
                      id={`detail-option-${option.value}`}
                      className="box-border flex h-7.5 w-25 cursor-pointer items-center border-0 bg-transparent px-2 text-left text-caption-medium text-subtitle aria-selected:rounded-4 aria-selected:outline-2 aria-selected:outline-primary aria-selected:-outline-offset-2"
                      role="option"
                      tabIndex={-1}
                      aria-selected={activeOption === option}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => chooseField(option.value)}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <label className="flex h-control-md w-52 flex-none">
            <span className="sr-only">상세 검색어</span>
            {/* Figma 입력 글자의 시작점과 단어 간격. 9.5px로 반올림하면 1배율에서 획이 이동한다. */}
            <input
              className="box-border h-control-md w-52 border-0 border-b border-primary bg-transparent pt-0.5 pr-0 pb-0 pl-[9.45px] text-caption-medium text-title placeholder:text-subtitle placeholder:[word-spacing:-0.25px] focus-visible:outline-none"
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
          className="h-control-md w-78 px-2.5 py-1.25 text-caption-medium text-left *:min-w-13"
        >
          검색하기
        </Button>
      </form>
    </div>
  )
}
