import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { triggerLoadMore } from '@/test/setup'
import { LoadMoreSentinel } from './load-more-sentinel'

it('목록 끝을 여러 번 감지해도 가장 최근에 전달한 추가 요청만 한 번 실행한다', () => {
  const previous = vi.fn()
  const current = vi.fn()
  const { rerender } = render(<LoadMoreSentinel enabled onLoadMore={previous} />)

  rerender(<LoadMoreSentinel enabled onLoadMore={current} />)
  triggerLoadMore()
  triggerLoadMore()

  expect(previous).not.toHaveBeenCalled()
  expect(current).toHaveBeenCalledTimes(1)
})

it('비활성화하거나 화면에서 제거하면 목록 끝을 감지해도 요청하지 않는다', () => {
  const load = vi.fn()
  const { rerender, unmount } = render(<LoadMoreSentinel enabled onLoadMore={load} />)
  rerender(<LoadMoreSentinel enabled={false} onLoadMore={load} />)
  triggerLoadMore()
  expect(load).not.toHaveBeenCalled()

  rerender(<LoadMoreSentinel enabled onLoadMore={load} />)
  unmount()
  triggerLoadMore()
  expect(load).not.toHaveBeenCalled()
})
