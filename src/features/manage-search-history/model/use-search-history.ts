import { useReducer, useRef } from 'react'
import {
  readSearchHistory,
  searchHistoryReducer,
  writeSearchHistory,
  type HistoryEvent,
} from './history'

export function useSearchHistory() {
  const [items, dispatch] = useReducer(searchHistoryReducer, undefined, () =>
    readSearchHistory(),
  )
  const pending = useRef(items)

  // React가 여러 이벤트를 모아 렌더링해도 저장소에는 직전 이벤트까지 반영한다.
  // 리듀서가 재실행될 수 있으므로 쓰기는 이벤트를 받은 시점에 한 번만 한다.
  const update = (event: HistoryEvent) => {
    pending.current = searchHistoryReducer(pending.current, event)
    dispatch(event)
    writeSearchHistory(pending.current)
  }

  return {
    items,
    record: (query: string) => update({ type: 'RECORD', query }),
    remove: (query: string) => update({ type: 'REMOVE', query }),
  }
}
