import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/favorite'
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
  it('AC-PAGE-002: shows 10 favorites first and reveals the next 10 at the list end', async () => {
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(Array.from({ length: 12 }, (_, index) => favorite(index + 1))),
    )

    renderApp('/favorites')
    expect(await screen.findByText('찜한 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.queryByText('찜한 책 11')).not.toBeInTheDocument()
    expect(screen.getByText('총 12권')).toBeInTheDocument()

    triggerLoadMore()
    expect(await screen.findByText('찜한 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(12)
  })
})
