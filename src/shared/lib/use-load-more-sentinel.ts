import { useEffect, useRef } from 'react'

export function useLoadMoreSentinel(onLoadMore: () => void, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const onLoadMoreRef = useRef(onLoadMore)

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  useEffect(() => {
    const node = ref.current
    if (!node || !enabled) {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        onLoadMoreRef.current()
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled])

  return ref
}
