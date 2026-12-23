import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const favoriteCss = readFileSync(
  resolve(import.meta.dirname, './toggle-favorite.module.css'),
  'utf8',
)
const favoriteTsx = readFileSync(
  resolve(import.meta.dirname, './toggle-favorite.tsx'),
  'utf8',
)
const likeIcons = readFileSync(
  resolve(import.meta.dirname, './like-icons.tsx'),
  'utf8',
)
const likeLine = readFileSync(
  resolve(import.meta.dirname, './like-line.svg'),
  'utf8',
)
const likeFill = readFileSync(
  resolve(import.meta.dirname, './like-fill.svg'),
  'utf8',
)
const rowCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../entities/book/ui/book-list-item.module.css',
  ),
  'utf8',
)
const detailCss = readFileSync(
  resolve(import.meta.dirname, '../../../entities/book/ui/book-detail.module.css'),
  'utf8',
)

describe('favorite heart layout', () => {
  it('AC-HEART-001: uses 24×24 like/line and like/fill SVG icons', () => {
    expect(likeLine).toContain('width="24"')
    expect(likeLine).toContain('height="24"')
    expect(likeLine).toContain('viewBox="0 0 24 24"')
    expect(likeFill).toContain('width="24"')
    expect(likeFill).toContain('height="24"')
    expect(likeFill).toContain('viewBox="0 0 24 24"')
    expect(likeIcons).toContain(
      'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3',
    )
    expect(likeIcons).toContain(
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5',
    )
    expect(likeLine).toContain(
      'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3',
    )
    expect(likeFill).toContain(
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5',
    )
    expect(favoriteTsx).toContain('<LikeIcon pressed={pressed} />')
    expect(favoriteTsx).toContain('aria-pressed={pressed}')
    expect(favoriteTsx).not.toContain('♡')
    expect(favoriteTsx).not.toContain('♥')
  })

  it('AC-HEART-002: paints a favorited heart #E84118 and an idle list heart white', () => {
    expect(tokens).toContain('--color-red: #e84118;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(favoriteCss).toContain('color: var(--color-white);')
    expect(favoriteCss).toContain('color: var(--color-red);')
    expect(favoriteCss).toMatch(/\.pressed\s*\{[^}]*color:\s*var\(--color-red\)/)
  })

  it('AC-HEART-003: places a 24×24 heart on the expanded cover at left 178px top 8px', () => {
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*left:\s*178px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*top:\s*8px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*width:\s*24px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*height:\s*24px/)
    expect(detailCss).toMatch(/\.coverWrap\s*\{[^}]*width:\s*210px/)
    expect(detailCss).toMatch(/\.coverWrap\s*\{[^}]*height:\s*280px/)
  })

  it('AC-HEART-003: places a 16×16 heart on the list cover at left 66.67%', () => {
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*left:\s*66\.67%/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*top:\s*0/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*width:\s*16px/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*height:\s*16px/)
    expect(rowCss).toMatch(/\.coverWrap\s*\{[^}]*width:\s*48px/)
    expect(rowCss).toMatch(/\.coverWrap\s*\{[^}]*height:\s*68px/)
  })
})
