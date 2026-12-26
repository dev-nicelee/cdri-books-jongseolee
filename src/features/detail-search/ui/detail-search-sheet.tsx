import { useRef, type FormEvent, type PointerEvent } from 'react'
import type { BookSearchTarget } from '@/entities/book'
import { Button } from '@/shared/ui'
import { DETAIL_SEARCH_OPTIONS } from '../model/target'

type DetailSearchSheetProps = {
  field: BookSearchTarget
  query: string
  onFieldChange: (field: BookSearchTarget) => void
  onQueryChange: (query: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClose: () => void
  onDragStart: () => void
  onDragEnd: (distance: number | null) => boolean
}

function showSheet(dialog: HTMLDialogElement) {
  const viewport = window.visualViewport
  // 화면 키보드가 레이아웃 높이를 바꾸지 않는 환경에서도 시트 하단을 보이는 영역에 맞춘다.
  const position = () => {
    if (!viewport) return
    const inset = window.innerHeight - viewport.height - viewport.offsetTop
    dialog.style.bottom = `${Math.max(0, inset)}px`
    dialog.style.maxHeight = `max(0px, ${viewport.height}px - 12px)`
  }
  position()
  viewport?.addEventListener('resize', position)
  viewport?.addEventListener('scroll', position)
  dialog.showModal()
  dialog.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true })

  return () => {
    viewport?.removeEventListener('resize', position)
    viewport?.removeEventListener('scroll', position)
    dialog.close()
  }
}

function SheetHandle({
  onClose,
  onDragStart,
  onDragEnd,
}: Pick<DetailSearchSheetProps, 'onClose' | 'onDragStart' | 'onDragEnd'>) {
  const drag = useRef<{
    pointerId: number
    startX: number
    startY: number
    sheet: HTMLDialogElement
  } | null>(null)

  function distance(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || start.pointerId !== event.pointerId) return 0
    const dy = event.clientY - start.startY
    return dy > Math.abs(event.clientX - start.startX) ? dy : 0
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return
    const { sheet } = drag.current
    const dismiss = onDragEnd(event.type === 'pointerup' ? distance(event) : null)
    drag.current = null
    if (!dismiss) {
      sheet.style.transitionProperty = ''
      sheet.style.translate = ''
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    sheet.inert = true
    const exit = sheet.animate(
      [{ translate: '0 100%' }],
      { duration: 160, easing: 'ease-out', fill: 'forwards' },
    )
    exit.onfinish = () => {
      if (sheet.open) onClose()
    }
  }

  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-1/2 flex h-11 w-24 -translate-x-1/2 cursor-grab touch-none justify-center pt-3 select-none active:cursor-grabbing"
      onPointerDown={(event) => {
        const sheet = event.currentTarget.closest('dialog')
        if (!sheet || sheet.inert || drag.current || !event.isPrimary || event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { sheet, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY }
        sheet.style.transitionProperty = 'none'
        onDragStart()
      }}
      onPointerMove={(event) => {
        if (drag.current?.pointerId !== event.pointerId) return
        drag.current.sheet.style.translate = `0 ${distance(event)}px`
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
    >
      <span className="pointer-events-none h-1 w-10 rounded-full bg-ui-gray" />
    </div>
  )
}

export function DetailSearchSheet({
  field,
  query,
  onFieldChange,
  onQueryChange,
  onSubmit,
  onClose,
  onDragStart,
  onDragEnd,
}: DetailSearchSheetProps) {
  return (
    <dialog
      ref={showSheet}
      id="detail-search-dialog"
      aria-labelledby="detail-search-title"
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border-0 bg-white p-0 text-title backdrop:bg-heading/40 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:starting:translate-y-full"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="relative mx-auto max-w-lg px-5 pt-5 pb-[calc(--spacing(6)+env(safe-area-inset-bottom))]">
        <SheetHandle onClose={onClose} onDragStart={onDragStart} onDragEnd={onDragEnd} />
        <div className="mb-3 flex items-center justify-between">
          <h2 id="detail-search-title" className="text-lg font-bold text-heading">
            상세 검색
          </h2>
          <button
            type="button"
            aria-label="상세 검색 닫기"
            className="-mr-3 grid size-11 cursor-pointer place-items-center rounded-8 text-text"
            onClick={onClose}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" autoComplete="off">
          <fieldset className="grid min-w-0 grid-cols-3 gap-2">
            <legend className="sr-only">검색 조건</legend>
            {DETAIL_SEARCH_OPTIONS.map(({ value, label }) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="target"
                  value={value}
                  checked={value === field}
                  onChange={() => onFieldChange(value)}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center rounded-8 border border-divider text-sm peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
          <input
            aria-label="상세 검색어"
            placeholder="검색어 입력"
            enterKeyHint="search"
            className="h-12 w-full rounded-8 bg-light-gray px-4 text-base placeholder:text-sm placeholder:text-text focus-visible:outline-primary"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          <Button type="submit" className="h-11 w-full text-sm" disabled={!query.trim()}>
            검색하기
          </Button>
        </form>
      </div>
    </dialog>
  )
}
