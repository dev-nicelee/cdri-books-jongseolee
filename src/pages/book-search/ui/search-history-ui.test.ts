import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const searchFormTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/search-books/ui/search-form.tsx',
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
    expect(searchFormTsx).toContain('bg-light-gray')
    expect(historyTsx).toContain('bg-light-gray')
    expect(searchFormTsx).toContain('has-[#search-history-list]:rounded-[24px]')
    expect(searchFormTsx).toContain('rounded-[24px]')
    expect(historyTsx).not.toContain('top-[calc(100%')
    expect(historyTsx).not.toMatch(/[\s"]border(?:-b|-t|-l|-r)?[\s"]/)
  })

  it('AC-HISTUI-002: matches the dropdown width to the 480px input and rounds only the bottom corners', () => {
    expect(searchFormTsx).toContain('w-[480px]')
    expect(historyTsx).toContain('w-full')
    expect(historyTsx).toContain('rounded-b-[24px]')
    expect(historyTsx).toContain('pt-[15px] pr-[25px] pb-[24px] pl-[51px]')
    expect(historyTsx).toContain('p-0')
    expect(historyTsx).toContain('h-[24px]')
    expect(historyTsx).toContain('mt-[16px]')
  })

  it('AC-HISTUI-003: puts a 24px close button on the right of each gray history row', () => {
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(tokens).toContain('--color-black: #222222;')
    expect(historyTsx).toContain('text-subtitle')
    expect(historyTsx).toContain('text-black')
    expect(historyTsx).toContain('h-[24px] w-[24px]')
    expect(historyTsx).toContain('검색 기록 삭제')
    expect(historyTsx).toContain('width="16"')
    expect(historyTsx).toContain('height="16"')
  })

  it('AC-CLOSE-001: draws the history close X to fill the 16×16 icon box', () => {
    expect(historyTsx).toContain('viewBox="0 0 16 16"')
    expect(historyTsx).toContain('M1 1 15 15M15 1 1 15')
    expect(historyTsx).toContain('strokeWidth="1.8"')
    expect(historyTsx).toContain('strokeLinecap="round"')
    expect(historyTsx).toContain('h-[24px] w-[24px]')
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
    expect(searchFormTsx).toContain('focus-within:outline-2')
    expect(searchFormTsx).toContain('focus-within:outline-none')
    expect(searchFormTsx).toContain('onPointerDown={() => setPointerFocus(true)}')
    expect(searchFormTsx).toContain('setPointerFocus(false)')
    expect(searchFormTsx).toContain('pointerFocus')
  })

  it('AC-FOCUS-004: hides the closed mouse-focus outline and keeps the keyboard outline rule', () => {
    expect(searchFormTsx).toContain('focus-within:outline-2')
    expect(searchFormTsx).toContain('focus-within:outline-primary')
    expect(searchFormTsx).toContain('focus-within:outline-offset-2')
    expect(searchFormTsx).toContain('focus-within:outline-none')
    expect(searchFormTsx).not.toContain(
      'pointerFocus:has-[#search-history-list]',
    )
  })

  it('AC-HISTPOS-002: keeps the open history panel at 480×153 with 24px radius', () => {
    expect(searchFormTsx).toContain('w-[480px]')
    expect(searchFormTsx).toContain('rounded-[24px]')
    expect(historyTsx).toContain('pt-[15px] pr-[25px] pb-[24px] pl-[51px]')
    expect(historyTsx).toContain('h-[24px]')
    expect(historyTsx).toContain('mt-[16px]')
  })
})
