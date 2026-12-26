import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'
import {
  bookListRenderCounts,
  countBookListItemRender,
  resetBookListRenderCounts,
} from '@/test/count-book-list-renders'

vi.mock('@/entities/book', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/book')>()
  return {
    ...actual,
    BookListItem: (props: Parameters<typeof actual.BookListItem>[0]) =>
      countBookListItemRender(actual.BookListItem, props),
  }
})

function createDocument(index: number) {
  return {
    title: `테스트 책 ${index}`,
    contents: `테스트 책 ${index} 소개`,
    url: `https://example.com/book/${index}`,
    isbn: `97889969913${String(index).padStart(2, '0')}`,
    datetime: '2014-11-17T00:00:00.000+09:00',
    authors: ['저자'],
    publisher: '출판사',
    translators: [],
    price: 10000,
    sale_price: 9000,
    thumbnail: '',
    status: '정상판매',
  }
}

afterEach(() => {
  localStorage.clear()
  resetBookListRenderCounts()
  vi.unstubAllGlobals()
})

describe('search list row rerenders', () => {
  // AC-PERF-RENDER-001
  it('accordion toggle does not rerender unchanged sibling rows', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 3, pageable_count: 3, is_end: true },
          documents: [createDocument(1), createDocument(2), createDocument(3)],
        }),
      }),
    )

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)

    const siblingId = '9788996991302'
    const siblingBefore = bookListRenderCounts.get(siblingId) ?? 0
    const toggledBefore = bookListRenderCounts.get('9788996991301') ?? 0

    await user.click(screen.getByRole('button', { name: '테스트 책 1 상세보기' }))
    expect(screen.getByText('테스트 책 1 소개')).toBeInTheDocument()

    expect(bookListRenderCounts.get('9788996991301')).toBeGreaterThan(toggledBefore)
    expect(bookListRenderCounts.get(siblingId)).toBe(siblingBefore)
    expect(bookListRenderCounts.get('9788996991303')).toBe(
      bookListRenderCounts.get(siblingId),
    )
  })

  // AC-PERF-RENDER-002
  it('favorite toggle does not rerender unchanged sibling rows', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 3, pageable_count: 3, is_end: true },
          documents: [createDocument(1), createDocument(2), createDocument(3)],
        }),
      }),
    )

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()

    const siblingId = '9788996991302'
    const siblingBefore = bookListRenderCounts.get(siblingId) ?? 0
    const toggledBefore = bookListRenderCounts.get('9788996991301') ?? 0

    await user.click(screen.getByRole('button', { name: '테스트 책 1 찜하기' }))
    expect(
      screen.getByRole('button', { name: '테스트 책 1 찜 해제' }),
    ).toBeInTheDocument()

    expect(bookListRenderCounts.get('9788996991301')).toBeGreaterThan(toggledBefore)
    expect(bookListRenderCounts.get(siblingId)).toBe(siblingBefore)
  })
})
