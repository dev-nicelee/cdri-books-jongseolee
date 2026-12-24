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
const rowCss = readFileSync(
  resolve(import.meta.dirname, './book-list-item.module.css'),
  'utf8',
)
const rowTsx = readFileSync(
  resolve(import.meta.dirname, './book-list-item.tsx'),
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
    expect(rowCss).toContain('height: 100px;')
    expect(rowCss).toMatch(/\.row\s*\{[^}]*border-bottom:\s*1px solid var\(--color-divider\)/)
    expect(rowCss).toMatch(/\.meta\s*\{[^}]*display:\s*flex/)
    expect(rowCss).toMatch(/\.meta\s*\{[^}]*align-items:\s*center/)
    expect(rowCss).toMatch(/\.meta\s*\{[^}]*gap:\s*var\(--space-16\)/)
    expect(tokens).toContain('--space-16: 16px;')
    expect(rowCss).toMatch(/\.title\s*\{[^}]*white-space:\s*nowrap/)
    expect(rowCss).toMatch(/\.title\s*\{[^}]*text-overflow:\s*ellipsis/)
    expect(rowCss).not.toMatch(/\.authors\s*\{[^}]*margin:\s*var\(--space-4\)/)
  })

  it('AC-ROW-002: places the 48×68 cover 48px from the left and the title group at 144px', () => {
    expect(rowCss).toMatch(/\.row\s*\{[^}]*padding:\s*16px 16px 16px 48px/)
    expect(rowCss).toMatch(/\.coverWrap\s*\{[^}]*width:\s*48px/)
    expect(rowCss).toMatch(/\.coverWrap\s*\{[^}]*height:\s*68px/)
    expect(rowCss).toMatch(/\.coverWrap\s*\{[^}]*margin-right:\s*48px/)
    expect(rowCss).toMatch(/\.cover,\s*\n\.coverFallback\s*\{[^}]*width:\s*48px/)
    expect(rowCss).toMatch(/\.cover,\s*\n\.coverFallback\s*\{[^}]*height:\s*68px/)
  })

  it('AC-ROW-003: sizes buy and detail buttons at 115×48 on search and favorites', () => {
    expect(rowCss).toMatch(/\.action\s*\{[^}]*width:\s*115px/)
    expect(rowCss).toMatch(/\.action\s*\{[^}]*height:\s*48px/)
    expect(rowTsx).toContain('styles.action')
    expect(rowTsx).toContain('styles.detail')
    expect(searchPage).toContain('<BookListItem')
    expect(favoritesPage).toContain('<BookListItem')
  })

  it('AC-CHEV-001: draws the detail arrow as a native 14×8 downward chevron', () => {
    const chevronTsx = readFileSync(
      resolve(import.meta.dirname, './detail-chevron.tsx'),
      'utf8',
    )
    const chevronCss = readFileSync(
      resolve(import.meta.dirname, './detail-chevron.module.css'),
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
    expect(chevronCss).toMatch(
      /\.collapsed,\s*\n\.expanded\s*\{[^}]*width:\s*14px/,
    )
    expect(chevronCss).toMatch(
      /\.collapsed,\s*\n\.expanded\s*\{[^}]*height:\s*8px/,
    )
    expect(chevronCss).toMatch(/\.collapsed\s*\{[^}]*left:\s*83px/)
    expect(chevronCss).toMatch(/\.collapsed\s*\{[^}]*top:\s*21px/)
    expect(chevronCss).toMatch(/\.collapsed\s*\{[^}]*transform:\s*none/)
    expect(chevronCss).toMatch(/\.expanded\s*\{[^}]*left:\s*83px/)
    expect(chevronCss).toMatch(/\.expanded\s*\{[^}]*top:\s*20px/)
    expect(chevronCss).toMatch(/\.expanded\s*\{[^}]*transform:\s*rotate\(180deg\)/)
    expect(chevronCss).not.toContain('rotate(90deg)')
    expect(chevronCss).not.toContain('rotate(-90deg)')
    expect(tokens).toContain('--color-ui-gray: #b1b8c0;')
    expect(chevronCss).toContain('color: var(--color-ui-gray);')
    expect(rowCss).toMatch(/\.action\.detail\s*\{[^}]*padding:\s*16px 0 0 20px/)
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
    const mobile = rowCss.slice(rowCss.indexOf('@media (max-width: 768px)'))
    expect(mobile).toMatch(/\.row\s*\{[^}]*flex-wrap:\s*wrap/)
    expect(mobile).toMatch(/\.row\s*\{[^}]*height:\s*auto/)
    expect(mobile).toMatch(/\.title\s*\{[^}]*white-space:\s*normal/)
    expect(mobile).toMatch(/\.price\s*\{[^}]*margin:\s*0/)
    expect(rowCss).toMatch(/\.row\s*\{[^}]*height:\s*100px/)
    expect(rowCss).toMatch(/\.title\s*\{[^}]*white-space:\s*nowrap/)
    expect(rowCss).toMatch(/\.action\s*\{[^}]*width:\s*115px/)
  })
})
