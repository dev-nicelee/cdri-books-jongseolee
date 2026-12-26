import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { readSearchHistory } from './history'
import { useSearchHistory } from './use-search-history'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

// AC-HRED-001/002
it('한 번의 렌더 전에 여러 작업이 이어져도 저장 목록은 화면과 같다', () => {
  const write = vi.spyOn(Storage.prototype, 'setItem')
  const { result } = renderHook(useSearchHistory, { reactStrictMode: true })

  act(() => {
    result.current.record('봄')
    result.current.record('여름')
    result.current.record('가을')
    result.current.record('봄')
    result.current.remove('여름')
  })

  expect(result.current.items).toEqual(['봄', '가을'])
  expect(readSearchHistory()).toEqual(result.current.items)
  expect(write).toHaveBeenCalledTimes(5)
})

it('저장에 실패해도 다음 변경에 화면의 최신 기록을 반영한다', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('저장 실패', 'QuotaExceededError')
  })
  const { result } = renderHook(useSearchHistory)

  act(() => result.current.record('봄'))
  expect(result.current.items).toEqual(['봄'])
  expect(readSearchHistory()).toEqual([])

  act(() => result.current.record('여름'))
  expect(readSearchHistory()).toEqual(['여름', '봄'])
})
