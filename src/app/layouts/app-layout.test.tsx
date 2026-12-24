import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render-app'

const layoutTsx = readFileSync(
  resolve(import.meta.dirname, './app-layout.tsx'),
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
    expect(layoutTsx).toContain('top-[-48px]')
    expect(layoutTsx).toContain('focus:top-[var(--space-8)]')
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
    expect(layoutTsx).toContain('h-[var(--header-height)] w-full')
    expect(layoutTsx).toContain('bg-white')
    expect(layoutTsx).toContain('relative box-border h-full w-full')
    expect(layoutTsx).not.toContain(
      'relative box-border h-full w-[min(100%,var(--content-max-width))]',
    )
  })

  it('AC-HDR-002: places the logo at the Figma left and centers the menu on the 960px axis with a 56px gap', () => {
    expect(layoutTsx).toContain(
      'left-[max(24px,min(8.33%,calc(50%-348px)))]',
    )
    expect(layoutTsx).toContain('8.33%')
    expect(layoutTsx).toContain('top-1/2')
    expect(layoutTsx).toContain('-translate-y-1/2')
    expect(layoutTsx).toContain('absolute top-1/2 left-1/2')
    expect(layoutTsx).toContain('-translate-x-1/2 -translate-y-1/2')
    expect(layoutTsx).toContain('gap-[56px]')
    expect(layoutTsx).not.toContain('left-[39.95%]')
    expect(layoutTsx).not.toContain('left-[46.98%]')
  })

  it('AC-HDR-003: draws the current menu underline as wide as the label in Primary', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(layoutTsx).toContain('w-max')
    expect(layoutTsx).toContain("after:content-['']")
    expect(layoutTsx).toContain('after:left-0')
    expect(layoutTsx).toContain('after:right-0')
    expect(layoutTsx).toContain('after:bg-primary')
  })

  it('AC-HDRUI-001: draws a 2px Primary underline below the active header menu', () => {
    expect(layoutTsx).toContain('after:bottom-[-8px]')
    expect(layoutTsx).toContain('after:h-[2px]')
    expect(layoutTsx).toContain('after:bg-primary')
  })

  it('AC-HDRUI-004: drops the mobile active underline below the label instead of crossing it', () => {
    expect(layoutTsx).toContain('max-[768px]:after:bottom-[-6px]')
    expect(layoutTsx).not.toContain('max-[768px]:after:bottom-[2px]')
  })

  it('AC-STICKY-001: keeps the header sticky without covering the first content', () => {
    expect(layoutTsx).toContain('sticky top-0')
    expect(layoutTsx).toContain('z-[3]')
    expect(layoutTsx).toContain('bg-white')
  })

  it('AC-HDRGAP-001: keeps a fixed 56px menu gap on wide desktop', () => {
    expect(layoutTsx).toContain('gap-[56px]')
  })

  it('AC-HDR-B-003: keeps the logo from overlapping the centered menu on tight desktop widths', () => {
    expect(layoutTsx).toContain(
      'left-[max(24px,min(8.33%,calc(50%-348px)))]',
    )
    expect(layoutTsx).toContain('gap-[56px]')
  })

  it('AC-HDRUI-002: uses the same header layout on search and favorites', () => {
    expect(layoutTsx).toContain('relative box-border h-full w-full')
    expect(layoutTsx).toContain('left-1/2')
    expect(layoutTsx).toContain('8.33%')
    expect(layoutTsx).toContain('gap-[56px]')
    expect(layoutTsx).toContain('h-[var(--header-height)]')
    expect(tokens).toContain('--header-height: 80px;')
  })

  it('AC-LAYOUT-SCROLL-001: scrolls main on the viewport edge and keeps a 960px inner column', () => {
    expect(layoutTsx).toContain('min-h-0 w-full flex-1')
    expect(layoutTsx).toContain('overflow-y-auto')
    expect(layoutTsx).toContain('overflow-x-hidden')
    expect(layoutTsx).toContain('w-[min(100%,var(--content-max-width))]')
    expect(layoutTsx).not.toContain('overflow-auto')
  })

  it('AC-LAYOUT-GAP-001: keeps an 80px desktop gap between the header and page content', () => {
    expect(layoutTsx).toContain('pt-[80px] pb-[48px]')
    expect(layoutTsx).toContain('max-[960px]:px-[var(--space-24)]')
    expect(layoutTsx).toContain('max-[768px]:py-[var(--space-24)]')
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
