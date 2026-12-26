import { useCallback, useRef } from 'react'

type LoadMoreSentinelProps = {
  enabled: boolean
  onLoadMore: () => void
}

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
      className="h-px w-full"
      aria-hidden="true"
      data-testid="load-more-sentinel"
    />
  )
}
