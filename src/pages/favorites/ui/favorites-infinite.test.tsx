import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/book'
import { renderApp } from '@/test/render-app'
import { triggerLoadMore } from '@/test/setup'

function favorite(index: number) {
  return {
    id: `97889969913${String(index).padStart(2, '0')}`,
    title: `찜한 책 ${index}`,
    authors: ['저자'],
    publisher: '출판사',
    translators: [],
    contents: '소개',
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
})

describe('favorites infinite scroll', () => {
  // AC-PAGE-005
  it('shows 10 favorites first and reveals the next 10 at the list end', async () => {
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(Array.from({ length: 25 }, (_, index) => favorite(index + 1))),
    )

    renderApp('/favorites')
    expect(await screen.findByText('찜한 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.queryByText('찜한 책 11')).not.toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 25건')).toBeInTheDocument()

    triggerLoadMore()
    expect(await screen.findByText('찜한 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)
    expect(screen.queryByText('찜한 책 21')).not.toBeInTheDocument()
  })

  // AC-PAGE-006
  it('does not render pagination dots, a more button, or page numbers on favorites', async () => {
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(Array.from({ length: 12 }, (_, index) => favorite(index + 1))),
    )

    renderApp('/favorites')
    expect(await screen.findByText('찜한 책 1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /더 보기|더보기/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: /페이지/ })).not.toBeInTheDocument()
    expect(screen.queryByText('⋮')).not.toBeInTheDocument()
  })
})
