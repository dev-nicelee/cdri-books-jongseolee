import { useCallback, useRef } from 'react'
import styles from './load-more-sentinel.module.css'

type LoadMoreSentinelProps = {
  enabled: boolean
  onLoadMore: () => void
}

// IntersectionObserver는 콜백 ref에서 붙이고, 반환한 정리 함수로 끊는다.
export function LoadMoreSentinel({
  enabled,
  onLoadMore,
}: LoadMoreSentinelProps) {
  const latestRef = useRef({ enabled, onLoadMore })
  // oxlint-disable-next-line react/refs -- observer 콜백이 최신 enabled/onLoadMore를 읽게 함
  latestRef.current = { enabled, onLoadMore }

  const setNode = useCallback((node: HTMLDivElement | null) => {
    if (!node) {
      return
    }

    let called = false
    const observer = new IntersectionObserver((entries) => {
      const latest = latestRef.current
      if (!latest.enabled || called) {
        return
      }
      if (entries.some((entry) => entry.isIntersecting)) {
        called = true
        latest.onLoadMore()
      }
    })

    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [])

  if (!enabled) {
    return null
  }

  return (
    <div
      ref={setNode}
      className={styles.sentinel}
      aria-hidden="true"
      data-testid="load-more-sentinel"
    />
  )
}
