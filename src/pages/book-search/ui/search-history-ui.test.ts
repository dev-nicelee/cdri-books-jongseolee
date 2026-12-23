import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const searchFormCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/search-books/ui/search-form.module.css',
  ),
  'utf8',
)
const historyCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/manage-search-history/ui/search-history-dropdown.module.css',
  ),
  'utf8',
)
const historyTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/manage-search-history/ui/search-history-dropdown.tsx',
  ),
  'utf8',
)

describe('search history dropdown layout', () => {
  it('AC-HISTUI-001: joins the open input and history list as one #F2F4F6 surface', () => {
    expect(tokens).toContain('--color-light-gray: #f2f4f6;')
    expect(searchFormCss).toContain('background: var(--color-light-gray);')
    expect(historyCss).toContain('background: var(--color-light-gray);')
    expect(searchFormCss).toContain('.field:has(:global(#search-history-list))')
    expect(searchFormCss).toContain('border-radius: 24px;')
    expect(historyCss).not.toContain('top: calc(100%')
    expect(historyCss).not.toMatch(/border:\s*1px/)
  })

  it('AC-HISTUI-002: matches the dropdown width to the 480px input and rounds only the bottom corners', () => {
    expect(searchFormCss).toContain('width: 480px;')
    expect(historyCss).toContain('width: 100%;')
    expect(historyCss).toContain('border-radius: 0 0 24px 24px;')
    expect(historyCss).toContain('padding: 15px 25px 24px 51px;')
    expect(historyCss).toContain('padding: 0;')
    expect(historyCss).toContain('height: 24px;')
    expect(historyCss).toContain('margin-top: 16px;')
  })

  it('AC-HISTUI-003: puts a 24px close button on the right of each gray history row', () => {
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(tokens).toContain('--color-black: #222222;')
    expect(historyCss).toContain('color: var(--color-subtitle);')
    expect(historyCss).toContain('color: var(--color-black);')
    expect(historyCss).toContain('width: 24px;')
    expect(historyCss).toContain('height: 24px;')
    expect(historyTsx).toContain('검색 기록 삭제')
    expect(historyTsx).toContain('width="16"')
    expect(historyTsx).toContain('height="16"')
  })

  it('AC-CLOSE-001: draws the history close X to fill the 16×16 icon box', () => {
    expect(historyTsx).toContain('viewBox="0 0 16 16"')
    expect(historyTsx).toContain('M1 1 15 15M15 1 1 15')
    expect(historyTsx).toContain('strokeWidth="1.8"')
    expect(historyTsx).toContain('strokeLinecap="round"')
    expect(historyCss).toContain('width: 24px;')
    expect(historyCss).toContain('height: 24px;')
  })

  it('AC-CLOSE-004: matches Figma close stroke weight and round ends', () => {
    expect(historyTsx).toContain('strokeWidth="1.8"')
    expect(historyTsx).toContain('strokeLinecap="round"')
    expect(historyTsx).not.toContain('strokeWidth="2.2"')
    expect(historyTsx).not.toContain('strokeLinecap="square"')
  })

  it('AC-HISTPOS-001: keeps the title-to-input gap so opening history does not lift the input', () => {
    const searchPageCss = readFileSync(
      resolve(import.meta.dirname, './book-search-page.module.css'),
      'utf8',
    )
    expect(searchPageCss).toMatch(/\.searchBox\s*\{[^}]*gap:\s*28\.9px/)
    expect(searchPageCss).not.toMatch(
      /\.searchBox\s*\{[^}]*justify-content:\s*space-between/,
    )
    expect(searchPageCss).toContain('min-height: 102.9px;')
  })

  it('AC-FOCUS-001: hides the mouse-open history outline and keeps keyboard focus visible', () => {
    const searchFormTsx = readFileSync(
      resolve(
        import.meta.dirname,
        '../../../features/search-books/ui/search-form.tsx',
      ),
      'utf8',
    )
    expect(searchFormCss).toContain('.field:focus-within')
    expect(searchFormCss).toContain('.field.pointerFocus:focus-within')
    expect(searchFormCss).toMatch(
      /\.field\.pointerFocus:focus-within\s*\{[^}]*outline:\s*none/,
    )
    expect(searchFormTsx).toContain('onPointerDown={() => setPointerFocus(true)}')
    expect(searchFormTsx).toContain('setPointerFocus(false)')
  })

  it('AC-FOCUS-004: hides the closed mouse-focus outline and keeps the keyboard outline rule', () => {
    expect(searchFormCss).toMatch(
      /\.field:focus-within\s*\{[^}]*outline:\s*2px solid var\(--color-primary\)/,
    )
    expect(searchFormCss).toMatch(
      /\.field\.pointerFocus:focus-within\s*\{[^}]*outline:\s*none/,
    )
    expect(searchFormCss).not.toContain(
      '.field.pointerFocus:has(:global(#search-history-list)):focus-within',
    )
  })

  it('AC-HISTPOS-002: keeps the open history panel at 480×153 with 24px radius', () => {
    expect(searchFormCss).toContain('width: 480px;')
    expect(searchFormCss).toContain('border-radius: 24px;')
    expect(historyCss).toContain('padding: 15px 25px 24px 51px;')
    expect(historyCss).toContain('height: 24px;')
    expect(historyCss).toContain('margin-top: 16px;')
  })
})
