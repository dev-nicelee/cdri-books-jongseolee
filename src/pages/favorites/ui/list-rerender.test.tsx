import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/book'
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

function favorite(index: number) {
  return {
    id: `97889969913${String(index).padStart(2, '0')}`,
    title: `찜한 책 ${index}`,
    authors: ['저자'],
    publisher: '출판사',
    translators: [],
    contents: `찜한 책 ${index} 소개`,
    url: `https://example.com/book/${index}`,
    isbn: `97889969913${String(index).padStart(2, '0')}`,
    thumbnail: '',
    price: 10000,
    salePrice: 9000,
    datetime: '',
    status: '',
  }
}

afterEach(() => {
  localStorage.clear()
  resetBookListRenderCounts()
})

describe('favorites list row rerenders', () => {
  // AC-PERF-RENDER-003
  it('accordion toggle does not rerender unchanged sibling rows', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([favorite(1), favorite(2), favorite(3)]),
    )

    renderApp('/favorites')
    expect(await screen.findByText('찜한 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)

    const siblingId = '9788996991302'
    const siblingBefore = bookListRenderCounts.get(siblingId) ?? 0
    const toggledBefore = bookListRenderCounts.get('9788996991301') ?? 0

    await user.click(screen.getByRole('button', { name: '찜한 책 1 상세보기' }))
    expect(screen.getByText('찜한 책 1 소개')).toBeInTheDocument()

    expect(bookListRenderCounts.get('9788996991301')).toBeGreaterThan(toggledBefore)
    expect(bookListRenderCounts.get(siblingId)).toBe(siblingBefore)
  })

  // AC-PERF-RENDER-004
  it('favorite toggle does not rerender remaining sibling rows', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([favorite(1), favorite(2), favorite(3)]),
    )

    renderApp('/favorites')
    expect(await screen.findByText('찜한 책 1')).toBeInTheDocument()

    const siblingId = '9788996991302'
    const siblingBefore = bookListRenderCounts.get(siblingId) ?? 0

    await user.click(screen.getByRole('button', { name: '찜한 책 1 찜 해제' }))
    expect(screen.queryByText('찜한 책 1')).not.toBeInTheDocument()
    expect(screen.getByText('찜한 책 2')).toBeInTheDocument()

    expect(bookListRenderCounts.get(siblingId)).toBe(siblingBefore)
  })
})
