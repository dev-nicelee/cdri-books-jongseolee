import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const pageCss = readFileSync(
  resolve(import.meta.dirname, './favorites-page.module.css'),
  'utf8',
)
const pageTsx = readFileSync(
  resolve(import.meta.dirname, './favorites-page.tsx'),
  'utf8',
)
const rowCss = readFileSync(
  resolve(import.meta.dirname, '../../../entities/book/ui/book-list-item.module.css'),
  'utf8',
)

describe('favorites page Figma layout', () => {
  it('AC-FAVUI-001: uses heading color #1A1E27 for the favorites title', () => {
    expect(tokens).toContain('--color-heading: #1a1e27;')
    expect(pageCss).toMatch(/\.title\s*\{[^}]*color:\s*var\(--color-heading\)/)
    expect(pageTsx).toContain('내가 찜한 책')
    expect(pageTsx).not.toContain('useEffect')
  })

  it('AC-FAVUI-002: shows 찜한 책 총 N건 12px below the title line', () => {
    expect(pageTsx).toContain('찜한 책')
    expect(pageTsx).toContain('총 {favorites.favorites.length}건')
    expect(pageTsx).not.toContain('권')
    expect(pageCss).toMatch(/\.title\s*\{[^}]*margin:\s*0 0 var\(--space-12\)/)
    expect(tokens).toContain('--space-12: 12px;')
    expect(pageCss).toMatch(/\.count\s*\{[^}]*line-height:\s*var\(--font-body-regular-line\)/)
  })

  it('AC-FAVUI-003: keeps list rows at left 480 with 100px divider spacing', () => {
    expect(pageCss).toMatch(/\.list\s*\{[^}]*margin-top:\s*36px/)
    expect(rowCss).toMatch(/\.row\s*\{[^}]*height:\s*100px/)
    expect(rowCss).toMatch(/\.row\s*\{[^}]*border-bottom:\s*1px solid var\(--color-divider\)/)
    expect(rowCss).not.toMatch(/\.item\s*\{[^}]*border-bottom:/)
  })
})
