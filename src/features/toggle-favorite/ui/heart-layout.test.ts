import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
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
const rowTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../entities/book/ui/book-list-item.tsx',
  ),
  'utf8',
)
const detailTsx = readFileSync(
  resolve(import.meta.dirname, '../../../entities/book/ui/book-detail.tsx'),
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
    expect(favoriteTsx).toContain('text-white')
    expect(favoriteTsx).toContain('text-red')
    expect(favoriteTsx).toContain("pressed ? 'text-red' : 'text-white'")
  })

  it('AC-HEART-003: places a 24×24 heart on the expanded cover at left 178px top 8px', () => {
    expect(detailTsx).toContain('top-[8px] left-[178px] h-[24px] w-[24px]')
    expect(detailTsx).toContain('h-[280px] w-[210px]')
  })

  it('AC-HEART-003: places a 16×16 heart on the list cover at left 66.67%', () => {
    expect(rowTsx).toContain('top-0 left-[66.67%] h-[16px] w-[16px]')
    expect(rowTsx).toContain('h-[68px] w-[48px]')
  })

  it('AC-HEART-004: keeps the visual heart slot and expands only the 44×44 hit area', () => {
    expect(favoriteTsx).toContain('relative block h-full w-full')
    expect(favoriteTsx).toContain("after:content-['']")
    expect(favoriteTsx).toContain('after:absolute')
    expect(favoriteTsx).toContain('after:top-1/2')
    expect(favoriteTsx).toContain('after:left-1/2')
    expect(favoriteTsx).toContain('after:h-[44px]')
    expect(favoriteTsx).toContain('after:w-[44px]')
    expect(favoriteTsx).toContain('after:-translate-x-1/2')
    expect(favoriteTsx).toContain('after:-translate-y-1/2')
    expect(rowTsx).toContain('h-[16px] w-[16px]')
    expect(detailTsx).toContain('h-[24px] w-[24px]')
    expect(detailTsx).toContain('left-[178px]')
    expect(detailTsx).toContain('top-[8px]')
    expect(rowTsx).toContain('left-[66.67%]')
    expect(rowTsx).toContain('top-0')
  })

  it('AC-HEART-005: draws a keyboard focus-visible outline around the heart button', () => {
    expect(favoriteTsx).toContain('focus-visible:outline-2')
    expect(favoriteTsx).toContain('focus-visible:outline-primary')
    expect(favoriteTsx).toContain('focus-visible:outline-offset-2')
    expect(favoriteTsx).toContain('focus-visible:rounded-4')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(tokens).toContain('--radius-4: 4px;')
  })
})
