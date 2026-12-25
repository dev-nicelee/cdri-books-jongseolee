import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const searchPageTsx = readFileSync(
  resolve(import.meta.dirname, './book-search-page.tsx'),
  'utf8',
)
const resultCountTsx = readFileSync(
  resolve(import.meta.dirname, '../../../shared/ui/result-count/result-count.tsx'),
  'utf8',
)
const searchFormTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/search-books/ui/search-form.tsx',
  ),
  'utf8',
)

describe('search box layout', () => {
  it('AC-SBOX-001: left-aligns the 도서 검색 title with Title2 and #1A1E27', () => {
    expect(tokens).toContain('--color-heading: #1a1e27;')
    expect(tokens).toContain('--font-title2-size: 22px;')
    expect(tokens).toContain('--font-title2-weight: 700;')
    expect(searchPageTsx).toContain('text-left')
    expect(searchPageTsx).toContain('text-heading')
    expect(searchPageTsx).toContain('text-[length:var(--font-title2-size)]')
    expect(searchPageTsx).toContain('font-[number:var(--font-title2-weight)]')
    expect(searchPageTsx).not.toContain('text-center text-heading')
  })

  it('AC-SBOX-002: sizes the input near 480px and the detail button at 72px', () => {
    expect(tokens).toContain('--color-light-gray: #f2f4f6;')
    expect(searchFormTsx).toContain('w-[568px]')
    expect(searchFormTsx).toContain('w-[480px]')
    expect(searchFormTsx).toContain('bg-light-gray')
    expect(searchFormTsx).toContain('rounded-[100px]')
    expect(searchFormTsx).toContain('pt-[10px] pr-0 pb-[10px] pl-[10px]')
    expect(searchFormTsx).toContain('gap-[11px]')
    expect(searchFormTsx).toContain('!w-[72px]')
    expect(searchFormTsx).toContain('!h-[35px]')
    expect(searchFormTsx).toContain('!px-[10px] !py-[5px]')
    expect(searchFormTsx).toContain('whitespace-nowrap')
    expect(searchFormTsx).toContain('!border-subtitle')
    expect(searchFormTsx).toContain('placeholder="검색어를 입력하세요"')
    expect(searchFormTsx).not.toContain('placeholder="검색어 입력"')
    expect(searchFormTsx).toContain('width="30"')
    expect(searchFormTsx).toContain('height="30"')
  })

  it('AC-ICON-001: draws the 30×30 search icon to the Figma vector inset', () => {
    expect(searchFormTsx).toContain('viewBox="0 0 30 30"')
    expect(searchFormTsx).toContain('cx="13.9"')
    expect(searchFormTsx).toContain('cy="14.9"')
    expect(searchFormTsx).toContain('r="7.8"')
    expect(searchFormTsx).toContain('strokeWidth="2.2"')
    expect(searchFormTsx).toContain('d="M19.4 20.4 23.8 24.8"')
    expect(searchFormTsx).toContain('strokeLinecap="round"')
    expect(searchFormTsx).toContain('h-[30px] w-[30px]')
    expect(searchFormTsx).toContain('text-title')
  })

  it('AC-SBOX-003: keeps title, result count, and list on the same left edge', () => {
    expect(searchPageTsx).toContain('w-[568px]')
    expect(searchPageTsx).toContain('flex flex-col')
    expect(searchPageTsx).toContain('gap-[var(--space-16)]')
    expect(searchPageTsx).not.toContain('text-center text-heading')
    expect(searchPageTsx).not.toContain('ml-[')
    expect(searchPageTsx).not.toContain('pl-[36px]')
  })

  it('AC-SBOX-004: keeps the search page at 100% width inside the 960px layout column', () => {
    const layoutTsx = readFileSync(
      resolve(import.meta.dirname, '../../../app/layouts/app-layout.tsx'),
      'utf8',
    )
    expect(searchPageTsx).toContain('flex w-full flex-col')
    expect(layoutTsx).toContain('w-[min(100%,var(--content-max-width))]')
    expect(searchPageTsx).not.toContain('w-[960px]')
    expect(searchPageTsx).not.toContain('pt-[32px]')
    expect(searchPageTsx).not.toContain('ml-[36px]')
  })

  it('AC-DBTN-001: sizes the detail search button at Figma 72×35', () => {
    expect(searchFormTsx).toContain('!w-[72px]')
    expect(searchFormTsx).toContain('!h-[35px]')
    expect(searchFormTsx).toContain('!min-h-[35px]')
    expect(searchFormTsx).toContain('!px-[10px] !py-[5px]')
    expect(searchFormTsx).toContain('!border-subtitle')
    expect(searchFormTsx).toContain('!rounded-8')
  })

  it('AC-COUNT-001: separates the search label and count by 16px and colors only the number Primary', () => {
    expect(tokens).toContain('--space-16: 16px;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(searchPageTsx).toContain(
      '<ResultCount label="도서 검색 결과" count={condition ? totalCount : 0} />',
    )
    expect(resultCountTsx).toContain('gap-[var(--space-16)]')
    expect(resultCountTsx).toContain('text-primary')
    expect(resultCountTsx).toContain(
      '총 <span className="text-primary">{count}</span>건',
    )
  })

  it('AC-PH-001: uses the drawn main placeholder and keeps the popup placeholder', () => {
    const popupTsx = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../features/detail-search/ui/detail-search-popup.tsx',
      ),
      'utf8',
    )
    expect(searchFormTsx).toContain('placeholder="검색어를 입력하세요"')
    expect(popupTsx).toContain('placeholder="검색어 입력"')
  })

  it('AC-DBTN-002: centers the 35px detail button in the 50px search row', () => {
    expect(searchFormTsx).toContain('h-[50px] flex-none items-center')
    expect(searchFormTsx).toContain('items-start gap-[16px]')
    expect(searchFormTsx).toContain('min-h-[50px]')
  })

  it('AC-DBTN-003: keeps the detail button nudge at Figma top 249', () => {
    expect(searchFormTsx).toContain('top-[0.61px]')
    expect(searchFormTsx).toContain('min-h-[50px]')
  })

  it('AC-SBOX-005: lifts only the closed input to Figma pixel top 240', () => {
    expect(searchFormTsx).toContain('top-[-0.890625px]')
    expect(searchFormTsx).toContain('top-[0.61px]')
    expect(searchFormTsx).toContain('min-h-[50px]')
  })

  it('AC-PH-002: clears UA input padding without a vertical text nudge', () => {
    expect(searchFormTsx).toContain('p-0 text-[length:var(--font-caption-size)]')
    expect(searchFormTsx).not.toContain('top-[1px]')
    expect(searchFormTsx).toContain('items-center gap-[11px]')
    expect(searchFormTsx).toContain('pt-[10px] pr-0 pb-[10px] pl-[10px]')
    expect(searchFormTsx).toContain('top-[0.61px]')
  })

  it('AC-SBOX-006: keeps the search icon and input on the same vertical center', () => {
    expect(searchFormTsx).toContain('items-center gap-[11px]')
    expect(searchFormTsx).toContain('h-[30px] w-[30px]')
    const inputClass = searchFormTsx.match(
      /id="book-search-query"\s+className="([^"]*)"/,
    )?.[1]
    expect(inputClass).toBeDefined()
    expect(inputClass).not.toContain('relative')
    expect(searchFormTsx).toContain('viewBox="0 0 30 30"')
  })

  it('AC-MOBILE-003: sits 상세검색 close under the search pill on mobile', () => {
    expect(searchFormTsx).toContain('max-[768px]:gap-[10px]')
    expect(searchFormTsx).toContain('max-[768px]:h-auto')
    expect(searchFormTsx).toContain('h-[50px]')
    expect(searchFormTsx).toContain('gap-[16px]')
  })

  it('AC-AUTO-001: turns off native autocomplete on the search form and input', () => {
    expect(searchFormTsx).toMatch(/<form[\s\S]*?autoComplete="off"/)
    expect(searchFormTsx).toMatch(
      /id="book-search-query"[\s\S]*?autoComplete="off"/,
    )
  })
})
