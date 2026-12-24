import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const searchPageCss = readFileSync(
  resolve(import.meta.dirname, './book-search-page.module.css'),
  'utf8',
)
const favoritesPageCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../favorites/ui/favorites-page.module.css',
  ),
  'utf8',
)
const searchPageTsx = readFileSync(
  resolve(import.meta.dirname, './book-search-page.tsx'),
  'utf8',
)
const favoritesPageTsx = readFileSync(
  resolve(import.meta.dirname, '../../favorites/ui/favorites-page.tsx'),
  'utf8',
)

describe('search and favorites page margins', () => {
  it('AC-MARGIN-001: keeps the 1920px search page inside the 960px column without a 36px left offset', () => {
    expect(searchPageCss).toContain('margin-inline: auto;')
    expect(searchPageCss).toContain('@media (min-width: 1920px)')
    expect(searchPageCss).toMatch(
      /@media \(min-width: 1920px\) \{\s*\.page \{[^}]*width:\s*960px/,
    )
    expect(searchPageCss).not.toContain('margin-left: 36px;')
    expect(searchPageCss).not.toContain('margin-right: 0;')
  })

  it('AC-MARGIN-002: uses the same 32px top padding on both pages from 1920px', () => {
    expect(searchPageCss).toMatch(
      /@media \(min-width: 1920px\) \{\s*\.page \{[^}]*padding-top:\s*32px/,
    )
    expect(favoritesPageCss).toMatch(
      /@media \(min-width: 1920px\) \{\s*\.page \{[^}]*padding-top:\s*32px/,
    )
    expect(searchPageCss).not.toContain('padding-top: 60px;')
  })

  it('AC-MARGIN-003: keeps a 36px gap between the count line and the first list row on both pages', () => {
    expect(searchPageCss).toMatch(/\.list\s*\{[^}]*margin-top:\s*36px/)
    expect(favoritesPageCss).toMatch(/\.list\s*\{[^}]*margin-top:\s*36px/)
    expect(searchPageTsx).toContain('className={styles.list}')
    expect(favoritesPageTsx).toContain('className={styles.list}')
    expect(searchPageCss).toMatch(/\.emptyResults\s*\{[^}]*gap:\s*120px/)
  })

  it('AC-MARGIN-004: centers the search empty icon on the content column from 1920px', () => {
    expect(searchPageCss).toContain('left: calc(50vw - 80px);')
    expect(favoritesPageCss).toContain('left: calc(50vw - 80px);')
    expect(searchPageCss).not.toContain('left: calc(50vw - 80px + 36px);')
    expect(searchPageCss).not.toContain('left: 910px;')
  })
})
