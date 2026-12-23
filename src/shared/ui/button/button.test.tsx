import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  it('AC-UI-004: renders four variants, ignores clicks when disabled, and shows loading', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    const { rerender } = render(
      <>
        <Button variant="primary">primary</Button>
        <Button variant="secondary">secondary</Button>
        <Button variant="outline">outline</Button>
        <Button variant="ghost">ghost</Button>
      </>,
    )

    expect(screen.getByRole('button', { name: 'primary' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'secondary' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'outline' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ghost' })).toBeInTheDocument()

    rerender(
      <Button disabled onClick={onClick}>
        구매하기
      </Button>,
    )
    await user.click(screen.getByRole('button', { name: '구매하기' }))
    expect(onClick).not.toHaveBeenCalled()

    rerender(
      <Button loading onClick={onClick}>
        구매하기
      </Button>,
    )
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '구매하기' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    await user.click(screen.getByRole('button', { name: '구매하기' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('AC-UI-005: renders a link button as an anchor with href', () => {
    render(
      <Button href="https://example.com/book" target="_blank">
        구매하기
      </Button>,
    )

    const link = screen.getByRole('link', { name: '구매하기' })
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', 'https://example.com/book')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
