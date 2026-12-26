import type { KeyboardEvent, RefObject } from 'react'
import type { ActorRefFrom } from 'xstate'
import type { BookSearchTarget } from '@/entities/book'
import type { detailSearchMachine } from '../model/machine'
import { DETAIL_SEARCH_OPTIONS } from '../model/target'

type FieldSelectProps = {
  field: BookSearchTarget
  menu: boolean
  activeIndex: number | null
  selectRef: RefObject<HTMLButtonElement | null>
  send: ActorRefFrom<typeof detailSearchMachine>['send']
}

export function DetailSearchFieldSelect({
  field,
  menu,
  activeIndex,
  selectRef,
  send,
}: FieldSelectProps) {
  const selectedLabel =
    DETAIL_SEARCH_OPTIONS.find((option) => option.value === field)?.label ?? '제목'
  const choices = DETAIL_SEARCH_OPTIONS.filter((option) => option.value !== field)
  const activeOption =
    activeIndex === null ? undefined : choices[activeIndex]

  const chooseField = (value: BookSearchTarget) => {
    send({ type: 'CHOOSE', field: value })
    selectRef.current?.focus()
  }

  const handleSelectKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      send({ type: 'MOVE', step })
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (activeOption) {
        chooseField(activeOption.value)
      } else {
        send({ type: 'MOVE', step: 1 })
      }
    }
  }

  return (
    <div
      className="relative z-2 h-control-md w-25 flex-none"
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) {
          return
        }
        send({ type: 'CLOSE_MENU' })
      }}
    >
      <button
        ref={selectRef}
        type="button"
        className="box-border flex h-control-md w-25 cursor-pointer items-center justify-between border-0 border-b border-divider bg-transparent pt-px pr-1 pb-0 pl-2 text-body2-bold leading-5 text-title focus-visible:rounded-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2"
        role="combobox"
        aria-label="검색 조건"
        aria-expanded={menu}
        aria-controls={menu ? 'detail-search-options' : undefined}
        aria-activedescendant={
          activeOption ? `detail-option-${activeOption.value}` : undefined
        }
        aria-haspopup="listbox"
        onClick={() => send({ type: menu ? 'CLOSE_MENU' : 'OPEN_MENU' })}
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
  )
}
