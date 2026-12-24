import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const searchPageCss = readFileSync(
  resolve(import.meta.dirname, './book-search-page.module.css'),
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
    expect(searchPageCss).toContain('text-align: left;')
    expect(searchPageCss).toContain('color: var(--color-heading);')
    expect(searchPageCss).toContain('font-size: var(--font-title2-size);')
    expect(searchPageCss).toContain('font-weight: var(--font-title2-weight);')
    expect(searchPageCss).not.toMatch(/\.title\s*\{[^}]*text-align:\s*center/)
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
    expect(searchPageCss).toContain('.searchBox')
    expect(searchPageCss).toContain('width: 568px;')
    expect(searchPageCss).toContain('.results')
    expect(searchPageCss).toContain('.count')
    expect(searchPageCss).not.toMatch(/\.title\s*\{[^}]*text-align:\s*center/)
    expect(searchPageCss).not.toMatch(/\.count\s*\{[^}]*margin-left/)
    expect(searchPageCss).not.toMatch(/\.results\s*\{[^}]*margin-left/)
  })

  it('AC-SBOX-004: keeps the search page at 100% width inside the 960px layout column', () => {
    const layoutCss = readFileSync(
      resolve(import.meta.dirname, '../../../app/layouts/app-layout.module.css'),
      'utf8',
    )
    expect(searchPageCss).toMatch(/\.page\s*\{[^}]*width:\s*100%/)
    expect(layoutCss).toMatch(
      /\.mainInner\s*\{[^}]*width:\s*min\(100%, var\(--content-max-width\)\)/,
    )
    expect(searchPageCss).not.toContain('width: 960px;')
    expect(searchPageCss).not.toContain('padding-top: 32px;')
    expect(searchPageCss).not.toContain('margin-left: 36px;')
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
    const searchPageTsx = readFileSync(
      resolve(import.meta.dirname, './book-search-page.tsx'),
      'utf8',
    )
    expect(tokens).toContain('--space-16: 16px;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(searchPageCss).toMatch(/\.count\s*\{[^}]*gap:\s*var\(--space-16\)/)
    expect(searchPageCss).toMatch(/\.countNumber\s*\{[^}]*color:\s*var\(--color-primary\)/)
    expect(searchPageTsx).toContain('styles.countNumber')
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
})
