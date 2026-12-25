import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const detailTsx = readFileSync(
  resolve(import.meta.dirname, './book-detail.tsx'),
  'utf8',
)
const coverTsx = readFileSync(
  resolve(import.meta.dirname, './book-cover.tsx'),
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
    expect(detailTsx).toContain('text-[length:var(--font-small-size)]')
    expect(detailTsx).toContain('font-[number:var(--font-weight-medium)]')
    expect(detailTsx).toContain('text-subtitle')
    expect(tokens).toContain('--font-small-size: 10px;')
    expect(tokens).toContain('--font-weight-medium: 500;')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(detailTsx).toContain('gap-[var(--space-8)]')
  })

  it('AC-ACCUI-003 AC-DETAILWIDTH-003: keeps the desktop panel 344px, cover 210×280, buy 240×48', () => {
    expect(detailTsx).toContain('h-[344px]')
    expect(detailTsx).toContain('bg-white')
    expect(coverTsx).toContain("lg: 'h-[280px] w-[210px] bg-white object-cover'")
    expect(detailTsx).toContain('top-[24px] left-[54px]')
    expect(detailTsx).toContain('h-[280px] w-[210px]')
    expect(detailTsx).toContain('top-[86px] left-[296px] h-[218px] w-[360px]')
    expect(detailTsx).toContain('right-[16px] bottom-[40px]')
    expect(detailTsx).toContain('!w-[240px]')
    expect(detailTsx).toContain('!h-[48px]')
    expect(detailTsx).toContain('top-[8px] left-[178px] h-[24px] w-[24px]')
  })

  it('AC-ACCUI-004: swaps the collapsed row for the expanded detail', () => {
    expect(itemTsx).toMatch(/isExpanded \? \(/)
    expect(itemTsx).toContain('<BookDetail')
    expect(detailTsx).toContain('bg-white')
  })

  it('AC-MOBILE-001: keeps the detail heart anchored to a relative cover on mobile', () => {
    expect(detailTsx).toContain('max-[768px]:relative')
    expect(detailTsx).toContain('max-[768px]:left-auto')
    expect(detailTsx).toContain('max-[768px]:top-auto')
    expect(detailTsx).toContain('h-[280px] w-[210px]')
    expect(detailTsx).toContain('max-[768px]:self-center')
    expect(detailTsx).not.toContain(
      'max-[768px]:static max-[768px]:top-auto max-[768px]:left-auto max-[768px]:mx-auto',
    )
    expect(detailTsx).toContain(
      'absolute top-[8px] left-[178px] h-[24px] w-[24px]',
    )
  })

  it('AC-MOBILE-002: resets desktop offsets so 상세보기, prices, and 구매하기 do not overlap on mobile', () => {
    expect(detailTsx).toContain(
      'max-[768px]:relative max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:self-end',
    )
    expect(detailTsx).toContain(
      'max-[768px]:static max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:self-end',
    )
    expect(detailTsx).toContain('max-[768px]:!w-full')
    expect(detailTsx).toContain('top-[26px] right-[16px]')
    expect(detailTsx).toContain('!w-[240px]')
  })
})
