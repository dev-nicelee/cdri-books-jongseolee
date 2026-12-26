import { useRef, useState } from 'react'
import {
  readSearchHistory,
  searchHistoryReducer,
  writeSearchHistory,
  type HistoryEvent,
} from './history'

export function useSearchHistory() {
  const [items, setItems] = useState(() => readSearchHistory())
  const latest = useRef(items)

  // 다음 렌더 전에 이어지는 입력도 직전 변경분을 기준으로 처리한다.
  const update = (event: HistoryEvent) => {
    const next = searchHistoryReducer(latest.current, event)
    latest.current = next
    setItems(next)
    writeSearchHistory(next)
  }

  return {
    items,
    record: (query: string) => update({ type: 'RECORD', query }),
    remove: (query: string) => update({ type: 'REMOVE', query }),
  }
}
