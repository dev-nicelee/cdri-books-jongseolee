import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const emptyTsx = readFileSync(
  resolve(import.meta.dirname, './empty-state.tsx'),
  'utf8',
)
const iconPngPath = resolve(import.meta.dirname, './icon-book.png')
const iconPng = readFileSync(iconPngPath)
const searchPage = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../pages/book-search/ui/book-search-page.tsx',
  ),
  'utf8',
)
const favoritesPage = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../pages/favorites/ui/favorites-page.tsx',
  ),
  'utf8',
)

describe('empty state layout', () => {
  it('AC-EMPTY-001: keeps NoData at 160×120 with an 80×80 icon_book illustration', () => {
    expect(emptyTsx).toContain('w-[160px]')
    expect(emptyTsx).toContain('h-[120px]')
    expect(emptyTsx).toContain('w-[80px]')
    expect(emptyTsx).toContain('h-[80px]')
    expect(emptyTsx).toContain('icon-book.png')
    expect(emptyTsx).toContain('width={80}')
    expect(emptyTsx).toContain('height={80}')
    expect(emptyTsx).toContain('alt=""')
    expect(iconPng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
    expect(iconPng.readUInt32BE(16)).toBe(160)
    expect(iconPng.readUInt32BE(20)).toBe(160)
  })

  it('AC-ICON-004: keeps the 80px empty illustration well below the original 700KB export', () => {
    expect(statSync(iconPngPath).size).toBeLessThan(30_000)
  })

  it('AC-EMPTY-002: places 16px 500 #6D7582 caption centered under the illustration', () => {
    expect(tokens).toContain('--color-text: #6d7582;')
    expect(tokens).toContain('--font-caption-size: 16px;')
    expect(tokens).toContain('--font-caption-weight: 500;')
    expect(tokens).toContain('--font-caption-line: 16px;')
    expect(emptyTsx).toContain('text-text')
    expect(emptyTsx).toContain('text-[length:var(--font-caption-size)]')
    expect(emptyTsx).toContain('font-[number:var(--font-caption-weight)]')
    expect(emptyTsx).toContain('leading-[var(--font-caption-line)]')
    expect(emptyTsx).toContain('text-center')
    expect(emptyTsx).toContain('whitespace-nowrap')
    expect(emptyTsx).toContain('mt-[24px]')
    expect(emptyTsx).not.toMatch(/#(?:[0-9a-fA-F]{3,8})\b/)
  })

  it('AC-EMPTY-003: search empty and favorites empty both render EmptyState', () => {
    expect(searchPage).toContain('<EmptyState message="검색된 결과가 없습니다." />')
    expect(favoritesPage).toContain('<EmptyState message="찜한 책이 없습니다." />')
    expect(searchPage).toContain("from '@/shared/ui'")
    expect(favoritesPage).toContain("from '@/shared/ui'")
  })

  it('places NoData in the page flow, centered in the content column', () => {
    const searchCss = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../pages/book-search/ui/book-search-page.module.css',
      ),
      'utf8',
    )
    const favoritesCss = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../pages/favorites/ui/favorites-page.module.css',
      ),
      'utf8',
    )
    expect(searchCss).toMatch(
      /\.emptyResults > :last-child\s*\{[^}]*align-self:\s*center/,
    )
    expect(favoritesCss).toMatch(/\.empty\s*\{[^}]*justify-content:\s*center/)
    expect(searchCss).not.toContain('left: calc(50vw - 80px);')
    expect(favoritesCss).not.toContain('left: calc(50vw - 80px);')
    expect(searchCss).not.toContain('left: 910px;')
    expect(favoritesCss).not.toContain('left: 910px;')
  })

  it('AC-EMPTY-WIDE-001: centers NoData on the content column without 1920px absolute offsets', () => {
    const searchCss = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../pages/book-search/ui/book-search-page.module.css',
      ),
      'utf8',
    )
    const favoritesCss = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../pages/favorites/ui/favorites-page.module.css',
      ),
      'utf8',
    )
    expect(searchCss).not.toContain('@media (min-width: 1920px)')
    expect(favoritesCss).not.toContain('@media (min-width: 1920px)')
    expect(searchCss).not.toContain('+ 36px')
    expect(searchCss).toContain('align-self: center;')
    expect(favoritesCss).toContain('justify-content: center;')
  })
})

