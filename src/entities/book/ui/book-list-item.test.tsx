import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Book } from '../model/types'
import { BookListItem } from './book-list-item'

const book: Book = {
  id: '9788996991342',
  title: '미움받을 용기',
  authors: ['기시미 이치로', '고가 후미타케'],
  publisher: '인플루엔셜',
  translators: ['전경아'],
  contents: '소개',
  url: 'https://search.daum.net/search?w=bookpage&bookId=1',
  isbn: '9788996991342',
  thumbnail: 'https://example.com/cover.jpg',
  price: 14900,
  salePrice: 13410,
  datetime: '2014-11-17T00:00:00.000+09:00',
  status: '정상판매',
}

describe('BookListItem', () => {
  // AC-SEARCH-005
  it('opens the buy link in a new tab with noopener', () => {
    render(<BookListItem book={book} />)

    const buyLink = screen.getByRole('link', { name: '구매하기' })
    expect(buyLink).toHaveAttribute('href', book.url)
    expect(buyLink).toHaveAttribute('target', '_blank')
    expect(buyLink.getAttribute('rel')).toContain('noopener')
  })

  // AC-ROW-001
  it('renders the title and authors together in the row', () => {
    render(<BookListItem book={book} />)

    expect(screen.getByRole('heading', { name: '미움받을 용기' })).toBeInTheDocument()
    expect(screen.getByText('기시미 이치로, 고가 후미타케')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '구매하기' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toBeInTheDocument()
  })

  // AC-PERF-IMG-001
  it('decodes the cover image asynchronously', () => {
    render(<BookListItem book={book} />)

    expect(screen.getByRole('img', { name: '미움받을 용기 표지' })).toHaveAttribute(
      'decoding',
      'async',
    )
    expect(screen.getByRole('img', { name: '미움받을 용기 표지' })).toHaveAttribute(
      'loading',
      'lazy',
    )
  })
})
