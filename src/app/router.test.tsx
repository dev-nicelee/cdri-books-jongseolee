import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '@/app/app'

afterEach(() => {
  window.history.pushState({}, '', '/')
})

describe('lazy route pages', () => {
  // AC-PERF-SPLIT-001
  it('loads search and favorites pages through React.lazy', async () => {
    const user = userEvent.setup()
    window.history.pushState({}, '', '/')
    render(<App />)

    expect(
      await screen.findByPlaceholderText('검색어를 입력하세요'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    expect(
      await screen.findByRole('heading', { name: '내가 찜한 책' }),
    ).toBeInTheDocument()
  })
})
