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

const LIKE_LINE_PATH =
  'M1 9.5C1 5.91017 3.91015 3 7.5 3C9.24701 3 10.8329 3.68982 12 4.80968'
const LIKE_FILL_PATH =
  'M7.5 4C4.46244 4 2 6.46245 2 9.5C2 15 8.5 20 12 21.1631C15.5 20 22 15 22 9.5'

describe('favorite heart layout', () => {
  it('AC-HEART-001: uses 24×24 like/line and like/fill SVG icons', () => {
    expect(likeLine).toContain('width="24"')
    expect(likeLine).toContain('height="24"')
    expect(likeLine).toContain('viewBox="0 0 24 24"')
    expect(likeFill).toContain('width="24"')
    expect(likeFill).toContain('height="24"')
    expect(likeFill).toContain('viewBox="0 0 24 24"')
    expect(likeIcons).toContain(LIKE_LINE_PATH)
    expect(likeIcons).toContain(LIKE_FILL_PATH)
    expect(likeLine).toContain(LIKE_LINE_PATH)
    expect(likeFill).toContain(LIKE_FILL_PATH)
    expect(likeLine).toContain('fill-rule="evenodd"')
    expect(likeFill).toContain('stroke-width="2"')
    expect(likeFill).toContain('stroke="#E84118"')
    expect(likeIcons).toContain('strokeWidth="2"')
    expect(likeIcons).toContain('fillRule="evenodd"')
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

  it('AC-HEART-004: keeps the visual heart slot and expands only the 44×44 hit area', () => {
    expect(favoriteCss).toMatch(/\.button\s*\{[^}]*position:\s*relative/)
    expect(favoriteCss).toMatch(/\.button\s*\{[^}]*width:\s*100%/)
    expect(favoriteCss).toMatch(/\.button\s*\{[^}]*height:\s*100%/)
    expect(favoriteCss).toMatch(
      /\.button::after\s*\{[^}]*content:\s*''[^}]*position:\s*absolute[^}]*top:\s*50%[^}]*left:\s*50%[^}]*width:\s*44px[^}]*height:\s*44px[^}]*transform:\s*translate\(-50%,\s*-50%\)/,
    )
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*width:\s*16px/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*height:\s*16px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*width:\s*24px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*height:\s*24px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*left:\s*178px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*top:\s*8px/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*left:\s*66\.67%/)
    expect(rowCss).toMatch(/\.favorite\s*\{[^}]*top:\s*0/)
  })

  it('AC-HEART-005: draws a keyboard focus-visible outline around the heart button', () => {
    expect(favoriteCss).toMatch(
      /\.button:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-primary\)/,
    )
    expect(favoriteCss).toMatch(
      /\.button:focus-visible\s*\{[^}]*outline-offset:\s*2px/,
    )
    expect(favoriteCss).toMatch(
      /\.button:focus-visible\s*\{[^}]*border-radius:\s*var\(--radius-4\)/,
    )
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(tokens).toContain('--radius-4: 4px;')
  })
})
