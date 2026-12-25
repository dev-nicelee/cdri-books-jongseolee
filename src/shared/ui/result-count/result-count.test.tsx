import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ResultCount } from './result-count'

describe('ResultCount', () => {
  it('AC-COUNT-001: keeps the label, Primary number, and polite live region', () => {
    render(<ResultCount label="도서 검색 결과" count={241} />)

    expect(screen.getByText('도서 검색 결과')).toBeInTheDocument()
    expect(
      screen.getByText((_, node) => node?.textContent === '총 241건'),
    ).toBeInTheDocument()
    expect(screen.getByText('241')).toHaveClass('text-primary')
    expect(screen.getByText('도서 검색 결과').closest('p')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })
})
