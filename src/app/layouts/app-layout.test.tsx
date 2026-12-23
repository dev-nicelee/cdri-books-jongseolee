import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render-app'

const headerCss = readFileSync(
  resolve(import.meta.dirname, './app-layout.module.css'),
  'utf8',
)
const tokens = readFileSync(
  resolve(import.meta.dirname, '../styles/tokens.css'),
  'utf8',
)

describe('header navigation', () => {
  it('AC-A11Y-004: exposes a skip link to the main content', () => {
    renderApp('/')
    expect(screen.getByRole('link', { name: '본문으로 건너뛰기' })).toHaveAttribute(
      'href',
      '#main-content',
    )
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
  })

  it('AC-UI-002: underlines 도서 검색 on / and 내가 찜한 책 on /favorites', () => {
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

  it('AC-HDR-001: keeps the header 80px tall with a white background and the logo at 8.33%', () => {
    expect(tokens).toContain('--header-height: 80px;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(headerCss).toContain('height: var(--header-height);')
    expect(headerCss).toContain('background: var(--color-white);')
    expect(headerCss).toContain('left: 8.33%;')
  })

  it('AC-HDR-002: places 도서 검색 at 39.95% and 내가 찜한 책 at 46.98%', () => {
    expect(headerCss).toContain('left: 39.95%;')
    expect(headerCss).toContain('left: 46.98%;')
  })

  it('AC-HDR-003: draws the current menu underline as wide as the label in Primary', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(headerCss).toContain('width: max-content;')
    expect(headerCss).toContain('.linkActive::after')
    expect(headerCss).toContain('left: 0;')
    expect(headerCss).toContain('right: 0;')
    expect(headerCss).toContain('background: var(--color-primary);')
  })

  it('AC-HDRUI-001: places header menu text and underline on the Figma search baseline', () => {
    expect(headerCss).toMatch(/\.link\s*\{[^}]*top:\s*32px/)
    expect(headerCss).toMatch(/\.linkActive::after\s*\{[^}]*top:\s*27px/)
    expect(headerCss).toMatch(/\.linkActive::after\s*\{[^}]*height:\s*2px/)
    expect(headerCss).toContain('background: var(--color-primary);')
  })

  it('AC-STICKY-001: keeps the header sticky without covering the first content', () => {
    expect(headerCss).toContain('position: sticky;')
    expect(headerCss).toContain('top: 0;')
    expect(headerCss).toContain('z-index: 3;')
    expect(headerCss).toContain('background: var(--color-white);')
  })

  it('AC-HDRGAP-001: keeps a fixed menu gap below the 1920 Figma header', () => {
    expect(headerCss).toContain('@media (max-width: 1919px) and (min-width: 769px)')
    expect(headerCss).toContain('gap: 56px;')
  })

  it('AC-HDRUI-002: uses the same header layout on search and favorites', () => {
    expect(headerCss).toContain('left: 8.33%;')
    expect(headerCss).toContain('left: 39.95%;')
    expect(headerCss).toContain('left: 46.98%;')
    expect(headerCss).toContain('height: var(--header-height);')
    expect(tokens).toContain('--header-height: 80px;')
  })

  it('AC-UI-003: moves between the two screens from the header and supports back', async () => {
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
