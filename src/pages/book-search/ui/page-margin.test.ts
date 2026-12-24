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
const layoutCss = readFileSync(
  resolve(import.meta.dirname, '../../../app/layouts/app-layout.module.css'),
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
  it('AC-MARGIN-001: keeps both pages at 100% width inside the 960px mainInner column', () => {
    expect(searchPageCss).toMatch(/\.page\s*\{[^}]*width:\s*100%/)
    expect(favoritesPageCss).toMatch(/\.page\s*\{[^}]*width:\s*100%/)
    expect(layoutCss).toMatch(
      /\.mainInner\s*\{[^}]*width:\s*min\(100%, var\(--content-max-width\)\)/,
    )
    expect(searchPageCss).not.toContain('width: 960px;')
    expect(searchPageCss).not.toContain('margin-left: 36px;')
    expect(searchPageCss).not.toContain('margin-right: 0;')
  })

  it('AC-MARGIN-002: uses the same 80px desktop top padding on both pages', () => {
    expect(layoutCss).toMatch(/\.main\s*\{[^}]*padding:\s*80px 0 48px/)
    expect(searchPageCss).not.toContain('padding-top: 32px;')
    expect(favoritesPageCss).not.toContain('padding-top: 32px;')
    expect(searchPageCss).not.toContain('padding-top: 60px;')
    expect(searchPageCss).not.toContain('@media (min-width: 1920px)')
    expect(favoritesPageCss).not.toContain('@media (min-width: 1920px)')
  })

  it('AC-MARGIN-003: keeps a 36px gap between the count line and the first list row on both pages', () => {
    expect(searchPageCss).toMatch(/\.list\s*\{[^}]*margin-top:\s*36px/)
    expect(favoritesPageCss).toMatch(/\.list\s*\{[^}]*margin-top:\s*36px/)
    expect(searchPageTsx).toContain('className={styles.list}')
    expect(favoritesPageTsx).toContain('className={styles.list}')
    expect(searchPageCss).toMatch(/\.emptyResults\s*\{[^}]*gap:\s*120px/)
  })

  it('AC-MARGIN-004: centers empty states in the page column without viewport absolute offsets', () => {
    expect(searchPageCss).toMatch(
      /\.emptyResults > :last-child\s*\{[^}]*align-self:\s*center/,
    )
    expect(favoritesPageCss).toMatch(/\.empty\s*\{[^}]*justify-content:\s*center/)
    expect(searchPageCss).not.toContain('left: calc(50vw - 80px);')
    expect(favoritesPageCss).not.toContain('left: calc(50vw - 80px);')
    expect(searchPageCss).not.toContain('left: 910px;')
    expect(favoritesPageCss).not.toContain('position: absolute;')
  })
})
