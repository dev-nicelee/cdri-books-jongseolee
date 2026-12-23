import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Book } from '../model/types'
import { BookListItem } from './book-list-item'

const discounted: Book = {
  id: '9788996991342',
  title: '미움받을 용기',
  authors: ['기시미 이치로'],
  publisher: '인플루엔셜',
  translators: [],
  contents: '책 소개 문장',
  url: 'https://example.com/book',
  isbn: '9788996991342',
  thumbnail: '',
  price: 14900,
  salePrice: 13410,
  datetime: '2014-11-17T00:00:00.000+09:00',
  status: '정상판매',
}

describe('book accordion', () => {
  it('AC-ACC-001: expands and collapses the selected book', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={discounted} />)

    const toggle = screen.getByRole('button', { name: /상세보기/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(screen.getByRole('button', { name: /상세보기/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByText('책 소개 문장')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    expect(screen.getByRole('button', { name: /상세보기/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.queryByText('책 소개 문장')).not.toBeInTheDocument()
  })

  it('AC-ACC-002: hides the sale price when the book has no discount', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={{ ...discounted, salePrice: null }} />)

    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    const detail = screen.getByTestId('book-detail')
    expect(detail).toHaveTextContent('14,900원')
    expect(detail).not.toHaveTextContent('13,410원')
  })

  it('AC-ACC-003: shows a struck original price and the sale price', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={discounted} />)

    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    const detail = screen.getByTestId('book-detail')
    const original = [...detail.querySelectorAll('span')].find(
      (node) => node.textContent === '14,900원',
    )
    expect(original?.className).toMatch(/original/)
    expect(detail).toHaveTextContent('13,410원')
  })

  it('AC-ACCUI-001: shows 원가 and 할인가 labels beside each amount', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={discounted} />)

    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    const detail = screen.getByTestId('book-detail')
    expect(detail).toHaveTextContent('원가')
    expect(detail).toHaveTextContent('할인가')
    expect(detail).toHaveTextContent('14,900원')
    expect(detail).toHaveTextContent('13,410원')
  })

  it('AC-ACCUI-002: hides the 할인가 label and amount when there is no sale price', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={{ ...discounted, salePrice: null }} />)

    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    const detail = screen.getByTestId('book-detail')
    expect(detail).toHaveTextContent('원가')
    expect(detail).not.toHaveTextContent('할인가')
    expect(detail).not.toHaveTextContent('13,410원')
  })

  it('AC-ACC-KEEP-CTRL: restores a controlled expanded accordion', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    const { rerender } = render(
      <BookListItem book={discounted} expanded={false} onToggle={onToggle} />,
    )

    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('책 소개 문장')).not.toBeInTheDocument()

    rerender(
      <BookListItem book={discounted} expanded onToggle={onToggle} />,
    )
    expect(screen.getByText('책 소개 문장')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /상세보기/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('AC-ACCUI-004: replaces the collapsed row with the expanded detail', async () => {
    const user = userEvent.setup()
    render(<BookListItem book={discounted} />)

    expect(
      screen.getByRole('img', { name: '미움받을 용기 표지 대체 이미지' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /상세보기/ }))
    expect(
      screen.queryByRole('img', { name: '미움받을 용기 표지 대체 이미지' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: '미움받을 용기 큰 표지 대체 이미지' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /상세보기/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })
})
