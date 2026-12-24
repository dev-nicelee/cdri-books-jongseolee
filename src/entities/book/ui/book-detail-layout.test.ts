import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const detailCss = readFileSync(
  resolve(import.meta.dirname, './book-detail.module.css'),
  'utf8',
)
const coverCss = readFileSync(
  resolve(import.meta.dirname, './book-cover.module.css'),
  'utf8',
)
const detailTsx = readFileSync(
  resolve(import.meta.dirname, './book-detail.tsx'),
  'utf8',
)
const itemTsx = readFileSync(
  resolve(import.meta.dirname, './book-list-item.tsx'),
  'utf8',
)

describe('book detail accordion layout', () => {
  it('AC-ACCUI-001: styles 원가 and 할인가 labels at 10px 500 subtitle color', () => {
    expect(detailTsx).toContain('원가')
    expect(detailTsx).toContain('할인가')
    expect(detailCss).toMatch(/\.priceLabel\s*\{[^}]*font-size:\s*var\(--font-small-size\)/)
    expect(detailCss).toMatch(
      /\.priceLabel\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\)/,
    )
    expect(detailCss).toMatch(/\.priceLabel\s*\{[^}]*color:\s*var\(--color-subtitle\)/)
    expect(tokens).toContain('--font-small-size: 10px;')
    expect(tokens).toContain('--font-weight-medium: 500;')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(detailCss).toMatch(/\.priceRow\s*\{[^}]*gap:\s*var\(--space-8\)/)
  })

  it('AC-ACCUI-003: keeps the expanded panel 344px, cover 210×280, buy 240×48', () => {
    expect(detailCss).toMatch(/\.detail\s*\{[^}]*height:\s*344px/)
    expect(detailCss).toMatch(/\.detail\s*\{[^}]*background:\s*var\(--color-white\)/)
    expect(coverCss).toMatch(/\.coverLg,\s*\n\.fallbackLg\s*\{[^}]*width:\s*210px/)
    expect(coverCss).toMatch(/\.coverLg,\s*\n\.fallbackLg\s*\{[^}]*height:\s*280px/)
    expect(detailCss).toMatch(/\.coverWrap\s*\{[^}]*left:\s*54px/)
    expect(detailCss).toMatch(/\.coverWrap\s*\{[^}]*top:\s*24px/)
    expect(detailCss).toMatch(/\.buy\s*\{[^}]*width:\s*240px/)
    expect(detailCss).toMatch(/\.buy\s*\{[^}]*height:\s*48px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*left:\s*178px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*top:\s*8px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*width:\s*24px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*height:\s*24px/)
  })

  it('AC-ACCUI-004: swaps the collapsed row for the expanded detail', () => {
    expect(itemTsx).toMatch(/isExpanded \? \(/)
    expect(itemTsx).toContain('<BookDetail')
    expect(detailCss).toContain('background: var(--color-white);')
  })

  it('AC-MOBILE-001: keeps the detail heart anchored to a relative cover on mobile', () => {
    const mobile = detailCss.slice(detailCss.indexOf('@media (max-width: 768px)'))
    expect(mobile).toMatch(
      /\.coverWrap\s*\{[^}]*position:\s*relative/,
    )
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*left:\s*auto/)
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*top:\s*auto/)
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*width:\s*210px/)
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*height:\s*280px/)
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*align-self:\s*center/)
    expect(mobile).not.toMatch(
      /\.coverWrap,\s*\n\s*\.heading[\s\S]*position:\s*static/,
    )
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*position:\s*absolute/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*top:\s*8px/)
    expect(detailCss).toMatch(/\.favorite\s*\{[^}]*left:\s*178px/)
  })

  it('AC-MOBILE-002: resets desktop offsets so 상세보기, prices, and 구매하기 do not overlap on mobile', () => {
    const mobile = detailCss.slice(detailCss.indexOf('@media (max-width: 768px)'))
    expect(mobile).toMatch(
      /\.detailToggle,\s*\n\s*\.priceRow,\s*\n\s*\.saleRow,\s*\n\s*\.buy\s*\{[^}]*top:\s*auto/,
    )
    expect(mobile).toMatch(
      /\.detailToggle,\s*\n\s*\.priceRow,\s*\n\s*\.saleRow,\s*\n\s*\.buy\s*\{[^}]*right:\s*auto/,
    )
    expect(mobile).toMatch(
      /\.detailToggle,\s*\n\s*\.priceRow,\s*\n\s*\.saleRow,\s*\n\s*\.buy\s*\{[^}]*bottom:\s*auto/,
    )
    expect(mobile).toMatch(
      /\.detailToggle,\s*\n\s*\.priceRow,\s*\n\s*\.saleRow,\s*\n\s*\.buy\s*\{[^}]*left:\s*auto/,
    )
    expect(mobile).toMatch(/\.detailToggle\s*\{[^}]*position:\s*relative/)
    expect(mobile).toMatch(/\.detailToggle\s*\{[^}]*align-self:\s*flex-end/)
    expect(mobile).toMatch(/\.priceRow\s*\{[^}]*align-self:\s*flex-end/)
    expect(mobile).toMatch(/\.buy\s*\{[^}]*width:\s*100%/)
    expect(detailCss).toMatch(/\.detailToggle\s*\{[^}]*top:\s*26px/)
    expect(detailCss).toMatch(/\.buy\s*\{[^}]*width:\s*240px/)
  })
})
