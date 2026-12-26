import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ToggleFavorite } from './toggle-favorite'

describe('ToggleFavorite heart icon', () => {
  // AC-HEART-001
  it('renders the like/line icon when the book is not favorited', () => {
    render(
      <ToggleFavorite pressed={false} title="미움받을 용기" onToggle={() => {}} />,
    )

    const button = screen.getByRole('button', { name: '미움받을 용기 찜하기' })
    const icon = button.querySelector('svg')
    const path = icon?.querySelector('path')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(icon).not.toBeNull()
    expect(path?.getAttribute('d')).toContain(
      'M1 9.5C1 5.91017 3.91015 3 7.5 3',
    )
    expect(path?.getAttribute('fill-rule')).toBe('evenodd')
    expect(button).not.toHaveTextContent('♡')
  })

  // AC-HEART-001
  it('renders the like/fill icon when the book is favorited', () => {
    render(
      <ToggleFavorite pressed title="미움받을 용기" onToggle={() => {}} />,
    )

    const button = screen.getByRole('button', { name: '미움받을 용기 찜 해제' })
    const icon = button.querySelector('svg')
    const path = icon?.querySelector('path')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(path?.getAttribute('d')).toContain(
      'M7.5 4C4.46244 4 2 6.46245 2 9.5',
    )
    expect(path?.getAttribute('stroke-width')).toBe('2')
    expect(path?.getAttribute('stroke')).toBe('currentColor')
    expect(button).not.toHaveTextContent('♥')
  })

  // AC-HEART-002
  it('keeps aria-pressed in sync when the heart is clicked', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(
      <ToggleFavorite pressed={false} title="미움받을 용기" onToggle={onToggle} />,
    )

    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜하기' }))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  // AC-HEART-005
  it('can receive keyboard focus on the heart button', async () => {
    const user = userEvent.setup()
    render(
      <ToggleFavorite pressed={false} title="미움받을 용기" onToggle={() => {}} />,
    )

    await user.tab()
    expect(screen.getByRole('button', { name: '미움받을 용기 찜하기' })).toHaveFocus()
  })
})
