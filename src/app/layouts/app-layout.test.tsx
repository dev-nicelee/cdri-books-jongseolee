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

  it('AC-HDR-001: keeps the header 80px tall, full width, with a white background', () => {
    expect(tokens).toContain('--header-height: 80px;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(tokens).toContain('--content-max-width: 960px;')
    expect(headerCss).toMatch(/\.header\s*\{[^}]*width:\s*100%/)
    expect(headerCss).toContain('height: var(--header-height);')
    expect(headerCss).toContain('background: var(--color-white);')
    expect(headerCss).toMatch(/\.headerInner\s*\{[^}]*width:\s*100%/)
    expect(headerCss).not.toMatch(
      /\.headerInner\s*\{[^}]*width:\s*min\(100%, var\(--content-max-width\)\)/,
    )
  })

  it('AC-HDR-002: places the logo at the Figma left and centers the menu on the 960px axis with a 56px gap', () => {
    expect(headerCss).toContain('left: max(24px, min(8.33%, calc(50% - 348px)));')
    expect(headerCss).toContain('8.33%')
    expect(headerCss).toMatch(/\.logo\s*\{[^}]*top:\s*50%/)
    expect(headerCss).toMatch(
      /\.logo\s*\{[^}]*transform:\s*translateY\(-50%\)/,
    )
    expect(headerCss).toMatch(/\.nav\s*\{[^}]*position:\s*absolute/)
    expect(headerCss).toMatch(/\.nav\s*\{[^}]*left:\s*50%/)
    expect(headerCss).toMatch(/\.nav\s*\{[^}]*top:\s*50%/)
    expect(headerCss).toMatch(
      /\.nav\s*\{[^}]*transform:\s*translate\(-50%,\s*-50%\)/,
    )
    expect(headerCss).toMatch(/\.nav\s*\{[^}]*gap:\s*56px/)
    expect(headerCss).not.toContain('left: 39.95%;')
    expect(headerCss).not.toContain('left: 46.98%;')
  })

  it('AC-HDR-003: draws the current menu underline as wide as the label in Primary', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(headerCss).toContain('width: max-content;')
    expect(headerCss).toContain('.linkActive::after')
    expect(headerCss).toContain('left: 0;')
    expect(headerCss).toContain('right: 0;')
    expect(headerCss).toContain('background: var(--color-primary);')
  })

  it('AC-HDRUI-001: draws a 2px Primary underline below the active header menu', () => {
    expect(headerCss).toMatch(/\.linkActive::after\s*\{[^}]*bottom:\s*-8px/)
    expect(headerCss).toMatch(/\.linkActive::after\s*\{[^}]*height:\s*2px/)
    expect(headerCss).toContain('background: var(--color-primary);')
  })

  it('AC-HDRUI-004: drops the mobile active underline below the label instead of crossing it', () => {
    expect(headerCss).toMatch(
      /@media \(max-width: 768px\) \{[\s\S]*\.linkActive::after \{[^}]*bottom:\s*-6px/,
    )
    expect(headerCss).not.toMatch(
      /@media \(max-width: 768px\) \{[\s\S]*\.linkActive::after \{[^}]*bottom:\s*2px/,
    )
  })

  it('AC-STICKY-001: keeps the header sticky without covering the first content', () => {
    expect(headerCss).toContain('position: sticky;')
    expect(headerCss).toContain('top: 0;')
    expect(headerCss).toContain('z-index: 3;')
    expect(headerCss).toContain('background: var(--color-white);')
  })

  it('AC-HDRGAP-001: keeps a fixed 56px menu gap on wide desktop', () => {
    expect(headerCss).toContain('gap: 56px;')
  })

  it('AC-HDR-B-003: keeps the logo from overlapping the centered menu on tight desktop widths', () => {
    expect(headerCss).toContain(
      'left: max(24px, min(8.33%, calc(50% - 348px)));',
    )
    expect(headerCss).toContain('gap: 56px;')
  })

  it('AC-HDRUI-002: uses the same header layout on search and favorites', () => {
    expect(headerCss).toContain('.headerInner')
    expect(headerCss).toContain('left: 50%;')
    expect(headerCss).toContain('8.33%')
    expect(headerCss).toContain('gap: 56px;')
    expect(headerCss).toContain('height: var(--header-height);')
    expect(tokens).toContain('--header-height: 80px;')
  })

  it('AC-LAYOUT-SCROLL-001: scrolls main on the viewport edge and keeps a 960px inner column', () => {
    expect(headerCss).toMatch(/\.main\s*\{[^}]*width:\s*100%/)
    expect(headerCss).toMatch(/\.main\s*\{[^}]*overflow-y:\s*auto/)
    expect(headerCss).toMatch(/\.main\s*\{[^}]*overflow-x:\s*hidden/)
    expect(headerCss).toMatch(
      /\.mainInner\s*\{[^}]*width:\s*min\(100%, var\(--content-max-width\)\)/,
    )
    expect(headerCss).not.toMatch(/\.main\s*\{[^}]*overflow:\s*auto/)
  })

  it('AC-LAYOUT-GAP-001: keeps an 80px desktop gap between the header and page content', () => {
    expect(headerCss).toMatch(/\.main\s*\{[^}]*padding:\s*80px 0 48px/)
    expect(headerCss).toContain('@media (max-width: 960px)')
    expect(headerCss).toMatch(
      /@media \(max-width: 960px\) \{[\s\S]*\.main \{[^}]*padding:\s*80px var\(--space-24\) 48px/,
    )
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
