import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const likeLine = readFileSync(
  resolve(import.meta.dirname, './like-line.svg'),
  'utf8',
)
const likeFill = readFileSync(
  resolve(import.meta.dirname, './like-fill.svg'),
  'utf8',
)
const LIKE_LINE_PATH =
  'M1 9.5C1 5.91017 3.91015 3 7.5 3C9.24701 3 10.8329 3.68982 12 4.80968'
const LIKE_FILL_PATH =
  'M7.5 4C4.46244 4 2 6.46245 2 9.5C2 15 8.5 20 12 21.1631C15.5 20 22 15 22 9.5'

describe('favorite heart layout', () => {
  // AC-HEART-001
  it('uses 24×24 like/line and like/fill SVG icons', () => {
    expect(likeLine).toContain('width="24"')
    expect(likeLine).toContain('height="24"')
    expect(likeLine).toContain('viewBox="0 0 24 24"')
    expect(likeFill).toContain('width="24"')
    expect(likeFill).toContain('height="24"')
    expect(likeFill).toContain('viewBox="0 0 24 24"')
    expect(likeLine).toContain(LIKE_LINE_PATH)
    expect(likeFill).toContain(LIKE_FILL_PATH)
    expect(likeLine).toContain('fill-rule="evenodd"')
    expect(likeFill).toContain('stroke-width="2"')
    expect(likeFill).toContain('stroke="#E84118"')
  })
})
