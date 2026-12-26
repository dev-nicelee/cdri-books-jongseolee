import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button, type ButtonSize, type ButtonVariant } from './button'

describe('Button', () => {
  // AC-UI-004
  it('renders four variants, ignores clicks when disabled, and shows loading', async () => {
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

  // AC-UI-005
  it('renders a link button as an anchor with href', () => {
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

// AC-TVBUTTON-001/002
describe('버튼 선택지와 키보드 동작', () => {
  it('4개 모양과 3개 크기를 조합하고 기본 속성을 유지한다', () => {
    const variants: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost']
    const sizes: ButtonSize[] = ['sm', 'md', 'lg']
    render(variants.flatMap(variant => sizes.map(size => (
      <Button variant={variant} size={size} key={variant + size}>{variant} {size}</Button>
    ))))
    expect(screen.getAllByRole('button')).toHaveLength(12)
    expect(screen.getByRole('button', { name: 'primary md' })).toHaveAttribute('type', 'button')
    // @ts-expect-error 정의에 없는 variant
    void <Button variant="accent">오류</Button>
    // @ts-expect-error 정의에 없는 size
    void <Button size="xl">오류</Button>
    // @ts-expect-error 일반 버튼은 링크 전용 속성을 받을 수 없다.
    void <Button target="_blank">오류</Button>
  })

  it('버튼과 외부 링크를 순서대로 탐색하고 Enter로 한 번씩 실행한다', async () => {
    const user = userEvent.setup()
    const click = vi.fn()
    const follow = vi.fn()
    render(<>
      <Button onClick={click}>검색</Button>
      <Button href="/buy" target="_blank" rel="opener" onClick={event => {
        event.preventDefault()
        follow()
      }}>구매</Button>
    </>)
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(click).toHaveBeenCalledOnce()
    await user.tab()
    const link = screen.getByRole('link')
    expect(link).toHaveFocus()
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await user.keyboard('{Enter}')
    expect(follow).toHaveBeenCalledOnce()
  })

  it.each(['disabled', 'loading'])('%s 링크는 클릭과 키보드 사용을 막는다', async state => {
    const user = userEvent.setup()
    const follow = vi.fn()
    render(<>
      <Button href="/buy" disabled={state === 'disabled'} loading={state === 'loading'} onClick={follow}>
        구매
      </Button>
      <Button>다음</Button>
    </>)
    const link = screen.getByText('구매').closest('a')
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('href')
    if (state === 'loading') expect(link).toHaveAttribute('aria-busy', 'true')
    await user.click(screen.getByText('구매'))
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(follow).not.toHaveBeenCalled()
  })
})
