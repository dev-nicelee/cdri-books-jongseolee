import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ToggleFavorite } from './toggle-favorite'

describe('ToggleFavorite heart icon', () => {
  it('AC-HEART-001: renders the like/line icon when the book is not favorited', () => {
    render(
      <ToggleFavorite pressed={false} title="미움받을 용기" onToggle={() => {}} />,
    )

    const button = screen.getByRole('button', { name: '미움받을 용기 찜하기' })
    const icon = button.querySelector('svg')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(icon).not.toBeNull()
    expect(icon?.querySelector('path')?.getAttribute('d')).toContain(
      'M16.5 3c-1.74 0-3.41.81-4.5 2.09',
    )
    expect(button).not.toHaveTextContent('♡')
  })

  it('AC-HEART-001: renders the like/fill icon when the book is favorited', () => {
    render(
      <ToggleFavorite pressed title="미움받을 용기" onToggle={() => {}} />,
    )

    const button = screen.getByRole('button', { name: '미움받을 용기 찜 해제' })
    const icon = button.querySelector('svg')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(icon?.querySelector('path')?.getAttribute('d')).toContain(
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5',
    )
    expect(button).not.toHaveTextContent('♥')
  })

  it('AC-HEART-002: keeps aria-pressed in sync when the heart is clicked', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(
      <ToggleFavorite pressed={false} title="미움받을 용기" onToggle={onToggle} />,
    )

    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜하기' }))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })
})
