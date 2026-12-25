import { useMachine } from '@xstate/react'
import { useState } from 'react'
import type { BookSearchTarget } from '@/entities/book'
import { DetailSearchPopup } from '@/features/detail-search'
import {
  addSearchHistory,
  readSearchHistory,
  removeSearchHistory,
  SearchHistoryDropdown,
  writeSearchHistory,
} from '@/features/manage-search-history'
import {
  SearchForm,
  toDetailSearch,
  toFullSearch,
  type SearchCondition,
} from '@/features/search-books'
import { searchFlowMachine } from '@/features/search-flow'

type BookSearchPanelProps = {
  initialQuery: string
  onSearch: (condition: SearchCondition) => void
}

export function BookSearchPanel({
  initialQuery,
  onSearch,
}: BookSearchPanelProps) {
  const [flow, send] = useMachine(searchFlowMachine)
  const [history, setHistory] = useState(() => readSearchHistory())

  const updateHistory = (items: string[]) => {
    setHistory(items)
    writeSearchHistory(items)
  }

  const submit = (query: string, target?: BookSearchTarget) => {
    updateHistory(addSearchHistory(history, query))
    send({ type: target ? 'DETAIL_SEARCH' : 'FULL_SEARCH' })
    onSearch(target ? toDetailSearch(query, target) : toFullSearch(query))
  }

  const closeHistory = () => send({ type: 'BLUR' })
  const removeHistory = (query: string) => {
    updateHistory(removeSearchHistory(history, query))
  }

  const closePopup = () => {
    send({ type: 'CLOSE_POPUP' })
    queueMicrotask(() => {
      document.getElementById('detail-search-button')?.focus()
    })
  }

  const togglePopup = () => {
    if (flow.matches('popup')) {
      closePopup()
      return
    }
    send({ type: 'OPEN_POPUP' })
  }

  return (
    <div className="flex w-142 max-w-full flex-col gap-7 pb-px max-tablet:pb-0 max-tablet:w-full max-tablet:gap-4">
      <h1 className="m-0 text-left text-title2 text-heading tablet:no-locl">도서 검색</h1>
      <SearchForm
        initialQuery={initialQuery}
        onSearch={submit}
        onFocus={() => send({ type: 'FOCUS' })}
        onBlur={closeHistory}
        onDetailSearch={togglePopup}
        detailSlot={
          flow.matches('popup') && (
            <DetailSearchPopup onClose={closePopup} onSearch={submit} />
          )
        }
        historySlot={
          flow.matches('history') && (
            <SearchHistoryDropdown
              items={history}
              onSelect={submit}
              onEscape={closeHistory}
              onRemove={removeHistory}
            />
          )
        }
      />
    </div>
  )
}
