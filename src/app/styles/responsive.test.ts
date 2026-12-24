import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const layoutTsx = readFileSync(
  resolve(import.meta.dirname, '../layouts/app-layout.tsx'),
  'utf8',
)
const rowTsx = readFileSync(
  resolve(import.meta.dirname, '../../entities/book/ui/book-list-item.tsx'),
  'utf8',
)
const detailTsx = readFileSync(
  resolve(import.meta.dirname, '../../entities/book/ui/book-detail.tsx'),
  'utf8',
)
const searchFormTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../features/search-books/ui/search-form.tsx',
  ),
  'utf8',
)
const popupTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../features/detail-search/ui/detail-search-popup.tsx',
  ),
  'utf8',
)
const searchPageTsx = readFileSync(
  resolve(import.meta.dirname, '../../pages/book-search/ui/book-search-page.tsx'),
  'utf8',
)

describe('AC-RESP-001 mobile layout rules', () => {
  it('keeps a 768px breakpoint in the screens that overflow on a narrow viewport', () => {
    expect(layoutTsx).toContain('max-[768px]:')
    expect(rowTsx).toContain('max-[768px]:')
    expect(detailTsx).toContain('max-[768px]:')
    expect(searchFormTsx).toContain('max-[768px]:')
    expect(popupTsx).toContain('max-[768px]:')
    expect(searchPageTsx).toContain('max-[768px]:')
  })

  it('AC-MOBILE-001: keeps mobile detail cover positioning inside the 768px query', () => {
    expect(detailTsx).toContain('absolute top-[24px] left-[54px]')
    expect(detailTsx).toContain('max-[768px]:relative')
    expect(detailTsx).toContain('max-[768px]:left-auto')
    expect(detailTsx).toContain('max-[768px]:top-auto')
    expect(detailTsx).toContain('!w-[240px]')
    expect(detailTsx).toContain('max-[768px]:!w-full')
  })

  it('AC-MOBILE-003: keeps the desktop search row gap and 상세검색 height', () => {
    expect(searchFormTsx).toContain('gap-[16px]')
    expect(searchFormTsx).toContain('h-[50px]')
    expect(searchFormTsx).toContain('max-[768px]:gap-[10px]')
    expect(searchFormTsx).toContain('max-[768px]:h-auto')
  })
})
