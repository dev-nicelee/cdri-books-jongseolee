import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const emptyCss = readFileSync(
  resolve(import.meta.dirname, './empty-state.module.css'),
  'utf8',
)
const emptyTsx = readFileSync(
  resolve(import.meta.dirname, './empty-state.tsx'),
  'utf8',
)
const iconSvg = readFileSync(
  resolve(import.meta.dirname, './icon-book.svg'),
  'utf8',
)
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
    expect(emptyCss).toMatch(/\.empty\s*\{[^}]*width:\s*160px/)
    expect(emptyCss).toMatch(/\.empty\s*\{[^}]*height:\s*120px/)
    expect(emptyCss).toMatch(/\.illustration\s*\{[^}]*width:\s*80px/)
    expect(emptyCss).toMatch(/\.illustration\s*\{[^}]*height:\s*80px/)
    expect(emptyTsx).toContain('icon-book.svg')
    expect(emptyTsx).toContain('width={80}')
    expect(emptyTsx).toContain('height={80}')
    expect(emptyTsx).toContain('alt=""')
    expect(iconSvg).toContain('width="80"')
    expect(iconSvg).toContain('height="80"')
    expect(iconSvg).toContain('#75C8CD')
    expect(iconSvg).toContain('#FFCE3B')
    expect(iconSvg).toContain('#203A50')
  })

  it('AC-EMPTY-002: places 16px 500 #6D7582 caption centered under the illustration', () => {
    expect(tokens).toContain('--color-text: #6d7582;')
    expect(tokens).toContain('--font-caption-size: 16px;')
    expect(tokens).toContain('--font-caption-weight: 500;')
    expect(tokens).toContain('--font-caption-line: 16px;')
    expect(emptyCss).toContain('color: var(--color-text);')
    expect(emptyCss).toContain('font-size: var(--font-caption-size);')
    expect(emptyCss).toContain('font-weight: var(--font-caption-weight);')
    expect(emptyCss).toContain('line-height: var(--font-caption-line);')
    expect(emptyCss).toContain('text-align: center;')
    expect(emptyCss).toContain('white-space: nowrap;')
    expect(emptyCss).toMatch(/\.message\s*\{[^}]*margin:\s*24px 0 0/)
  })

  it('AC-EMPTY-003: search empty and favorites empty both render EmptyState', () => {
    expect(searchPage).toContain('<EmptyState message="검색된 결과가 없습니다." />')
    expect(favoritesPage).toContain('<EmptyState message="찜한 책이 없습니다." />')
    expect(searchPage).toContain("from '@/shared/ui'")
    expect(favoritesPage).toContain("from '@/shared/ui'")
  })

  it('places NoData at Figma 1920 left 910px and screen-specific top', () => {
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
    expect(searchCss).toContain('left: 910px;')
    expect(searchCss).toContain('top: 459px;')
    expect(favoritesCss).toContain('left: 910px;')
    expect(favoritesCss).toContain('top: 345px;')
  })
})
