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
  it.each([discounted.salePrice, null])(
    'AC-DETAILWIDTH-001: intro and prices use separate grid rows at limited width (sale %s)',
    (salePrice) => {
      render(<BookListItem book={{ ...discounted, salePrice }} expanded />)
      const panel = screen.getByTestId('book-detail')
      const compact = '@max-[928px]/detail:'
      expect(panel.parentElement).toHaveClass('min-[768px]:@container/detail')
      expect(panel).toHaveClass(compact + 'grid', compact + 'h-auto')
      const intro = screen.getByText(discounted.contents)
      expect(intro.parentElement).toHaveClass(compact + 'static', compact + 'col-span-2')
      expect(intro).toHaveClass(compact + 'h-auto')
      const prices = screen.getByText('원가').parentElement?.parentElement
      expect(prices).toHaveClass(compact + 'flex', compact + 'flex-col')
      const labels = screen.getAllByText(/^(원가|할인가)$/)
      expect(labels).toHaveLength(salePrice === null ? 1 : 2)
      for (const label of labels) {
        expect(label.parentElement).toHaveClass(compact + 'static')
        expect(prices).toContainElement(label)
      }
    },
  )

  it('AC-DETAILWIDTH-002: long text keeps both actions available after expansion', async () => {
    const user = userEvent.setup()
    const title = '긴 제목 '.repeat(12).trim()
    const contents = '책을 소개하는 문장입니다. '.repeat(30).trim()
    render(<BookListItem book={{ ...discounted, title, contents }} />)
    const toggle = () => screen.getByRole('button', { name: title + ' 상세보기' })
    await user.click(toggle())
    expect(screen.getByRole('heading', { name: title })).toHaveClass(
      '@max-[928px]/detail:whitespace-normal',
    )
    expect(screen.getByText(contents)).toBeInTheDocument()
    const buy = screen.getByRole('link', { name: '구매하기' })
    expect(buy).toHaveClass('@max-[928px]/detail:static')
    expect(buy).toHaveAttribute('href', discounted.url)
    expect(buy).toHaveAttribute('target', '_blank')
    expect(buy.getAttribute('rel')).toContain('noopener')
    expect(buy.getAttribute('rel')).toContain('noreferrer')
    await user.click(toggle())
    expect(screen.queryByTestId('book-detail')).not.toBeInTheDocument()
  })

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
