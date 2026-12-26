import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render-app'

describe('header navigation', () => {
  // AC-A11Y-004
  it('exposes a skip link to the main content', () => {
    renderApp('/')
    expect(screen.getByRole('link', { name: '본문으로 건너뛰기' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
  })

  // AC-UI-002
  it('underlines 도서 검색 on / and 내가 찜한 책 on /favorites', () => {
    const { unmount } = renderApp('/')
    expect(screen.getByRole('link', { name: '도서 검색' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: '도서 검색' })).toHaveAttribute(
      'href',
      '/',
    )
    expect(screen.getByRole('link', { name: '내가 찜한 책' })).not.toHaveAttribute(
      'aria-current',
    )
    unmount()

    const favorites = renderApp('/favorites')
    expect(screen.getByRole('link', { name: '내가 찜한 책' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: '도서 검색' })).not.toHaveAttribute(
      'aria-current',
    )
    favorites.unmount()
  })

  // AC-UI-003
  it('moves between the two screens from the header and supports back', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')

    expect(screen.getByRole('heading', { name: '도서 검색' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    expect(router.state.location.pathname).toBe('/favorites')
    expect(
      screen.getByRole('heading', { name: '내가 찜한 책' }),
    ).toBeInTheDocument()

    await router.navigate(-1)
    expect(router.state.location.pathname).toBe('/')
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: '도서 검색' }),
      ).toBeInTheDocument()
    })
  })
})
