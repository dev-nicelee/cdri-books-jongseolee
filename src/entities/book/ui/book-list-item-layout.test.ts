import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const layoutCss = readFileSync(
  resolve(import.meta.dirname, '../../../app/layouts/app-layout.module.css'),
  'utf8',
)
const rowTsx = readFileSync(
  resolve(import.meta.dirname, './book-list-item.tsx'),
  'utf8',
)
const coverTsx = readFileSync(
  resolve(import.meta.dirname, './book-cover.tsx'),
  'utf8',
)
const favoritesPage = readFileSync(
  resolve(import.meta.dirname, '../../../pages/favorites/ui/favorites-page.tsx'),
  'utf8',
)
const searchPage = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../pages/book-search/ui/book-search-page.tsx',
  ),
  'utf8',
)

describe('book list row layout', () => {
  it('AC-ROW-001: keeps the row 100px tall with title and author on one line 16px apart', () => {
    expect(rowTsx).toContain('h-[100px]')
    expect(rowTsx).toContain('border-b border-divider')
    expect(rowTsx).toContain('flex min-w-0 flex-1 items-center gap-[var(--space-16)]')
    expect(tokens).toContain('--space-16: 16px;')
    expect(rowTsx).toContain('whitespace-nowrap')
    expect(rowTsx).toContain('text-ellipsis')
    expect(rowTsx).not.toContain('mt-[var(--space-4)]')
  })

  it('AC-ROW-002: places the 48×68 cover 48px from the left and the title group at 144px', () => {
    expect(rowTsx).toContain('pl-[48px]')
    expect(rowTsx).toContain('py-[16px] pr-[16px]')
    expect(rowTsx).toContain('h-[68px] w-[48px]')
    expect(rowTsx).toContain('mr-[48px]')
    expect(coverTsx).toContain("sm: 'h-[68px] w-[48px] bg-light-gray object-cover'")
  })

  it('AC-ROW-003: sizes buy and detail buttons at 115×48 on search and favorites', () => {
    expect(rowTsx).toContain('!h-[48px] !w-[115px]')
    expect(rowTsx).toContain('상세보기')
    expect(searchPage).toContain('<BookListItem')
    expect(favoritesPage).toContain('<BookListItem')
  })

  it('AC-CHEV-001: draws the detail arrow as a native 14×8 downward chevron', () => {
    const chevronTsx = readFileSync(
      resolve(import.meta.dirname, './detail-chevron.tsx'),
      'utf8',
    )
    const detailTsx = readFileSync(
      resolve(import.meta.dirname, './book-detail.tsx'),
      'utf8',
    )
    expect(rowTsx).toContain('<DetailChevron expanded={false} />')
    expect(detailTsx).toContain('<DetailChevron expanded />')
    expect(rowTsx).not.toContain('⌄')
    expect(detailTsx).not.toContain('⌃')
    expect(chevronTsx).toContain('width="14"')
    expect(chevronTsx).toContain('height="8"')
    expect(chevronTsx).toContain('viewBox="0 0 14 8"')
    expect(chevronTsx).toContain('strokeWidth="1.75"')
    expect(chevronTsx).toContain('strokeLinecap="round"')
    expect(chevronTsx).toContain('strokeLinejoin="round"')
    expect(chevronTsx).not.toContain('width="8"')
    expect(chevronTsx).not.toContain('viewBox="0 0 8 14"')
    expect(chevronTsx).toContain('h-[8px] w-[14px]')
    expect(chevronTsx).toContain('top-[21px] left-[83px]')
    expect(chevronTsx).toContain('top-[20px] left-[83px]')
    expect(chevronTsx).toContain('rotate-180')
    expect(chevronTsx).not.toContain('rotate-90')
    expect(chevronTsx).not.toContain('-rotate-90')
    expect(tokens).toContain('--color-ui-gray: #b1b8c0;')
    expect(chevronTsx).toContain('text-ui-gray')
    expect(rowTsx).toContain('!pt-[16px] !pr-0 !pb-0 !pl-[20px]')
  })

  it('AC-ROW-004: uses a 960px content column and Primary buy button color', () => {
    expect(tokens).toContain('--content-max-width: 960px;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(layoutCss).toContain('width: min(100%, var(--content-max-width));')
    expect(layoutCss).toMatch(/\.mainInner\s*\{[^}]*width:\s*min\(100%, var\(--content-max-width\)\)/)
    expect(layoutCss).toMatch(/\.main\s*\{[^}]*padding:\s*80px 0 48px/)
    expect(rowTsx).toContain('variant="primary"')
  })

  it('AC-MOBILE-004: wraps collapsed rows on mobile without changing the desktop 100px row', () => {
    expect(rowTsx).toContain('max-[768px]:flex-wrap')
    expect(rowTsx).toContain('max-[768px]:h-auto')
    expect(rowTsx).toContain('max-[768px]:whitespace-normal')
    expect(rowTsx).toContain('max-[768px]:m-0')
    expect(rowTsx).toContain('h-[100px]')
    expect(rowTsx).toContain('whitespace-nowrap')
    expect(rowTsx).toContain('!w-[115px]')
  })
})
