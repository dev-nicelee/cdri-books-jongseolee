import { useMachine } from '@xstate/react'
import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Button } from '@/shared/ui'
import { detailSearchMachine } from '../model/machine'
import { DetailSearchSheet } from './detail-search-sheet'
import { DetailSearchFieldSelect } from './detail-search-field-select'
import { toBookSearchTarget } from '../model/target'
import type { BookSearchTarget } from '@/entities/book'

type DetailSearchPopupProps = {
  onClose: () => void
  onSearch: (query: string, target: BookSearchTarget) => void
}

function getFocusable(dialog: HTMLElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>(
      'button, input, [href], [tabindex]',
    ),
  ].filter((element) => element.tabIndex >= 0 && !element.hasAttribute('disabled'))
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const [state, send, actor] = useMachine(detailSearchMachine)
  const { field, activeIndex } = state.context
  const menu = state.matches({ desktop: 'selectingField' })
  const [query, setQuery] = useState('')
  const selectRef = useRef<HTMLButtonElement>(null)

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
        send({ type: 'CLOSE_MENU' })
        selectRef.current?.focus()
        return
      }
      onClose()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const focusable = getFocusable(event.currentTarget)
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

  if (state.matches('mobile')) {
    return (
      <DetailSearchSheet
        field={field}
        query={query}
        onFieldChange={(value) => send({ type: 'CHOOSE', field: value })}
        onDragStart={() => send({ type: 'DRAG_START' })}
        onDragEnd={(distance) => {
          send(distance === null ? { type: 'DRAG_CANCEL' } : { type: 'DRAG_END', distance })
          return actor.getSnapshot().matches({ mobile: 'closing' })
        }}
        onQueryChange={setQuery}
        onSubmit={handleSubmit}
        onClose={onClose}
      />
    )
  }

  // SearchBox의 버튼 래퍼는 (496, 52.89), 팝업은 두 상태 모두 (354, 111)에서 시작한다.
  return (
    <div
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
          <DetailSearchFieldSelect
            field={field}
            menu={menu}
            activeIndex={activeIndex}
            selectRef={selectRef}
            send={send}
          />
          <label className="flex h-control-md w-52 flex-none">
            <span className="sr-only">상세 검색어</span>
            {/* Figma 입력 글자의 시작점. 9.5px로 반올림하면 1배율에서 획이 이동한다. */}
            <input
              className="box-border h-control-md w-52 border-0 border-b border-primary bg-transparent pt-0.5 pr-0 pb-0 pl-[9.45px] text-caption-medium text-title placeholder:text-subtitle tablet:no-locl focus-visible:outline-none"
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
