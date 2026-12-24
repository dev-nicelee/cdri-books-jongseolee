import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const popupTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/detail-search/ui/detail-search-popup.tsx',
  ),
  'utf8',
)

describe('detail search popup layout', () => {
  it('AC-DPOP-001: sizes the popup 360×160 with white fill, 8px radius, and Figma shadow', () => {
    expect(popupTsx).toContain('w-[360px]')
    expect(popupTsx).toContain('h-[160px]')
    expect(popupTsx).toContain('bg-white')
    expect(popupTsx).toContain('rounded-[8px]')
    expect(popupTsx).toContain(
      'shadow-[0px_4px_14px_6px_rgba(151,151,151,0.15)]',
    )
    expect(popupTsx).toContain('h-[20px] w-[20px]')
    expect(tokens).toContain('--color-ui-gray: #b1b8c0;')
    expect(popupTsx).toContain('text-ui-gray')
    expect(popupTsx).toContain('placeholder="검색어 입력"')
    expect(popupTsx).not.toContain('useEffect')
  })

  it('AC-DPOP-002: sizes the select 100×36, input 208×36, and 검색하기 312×36', () => {
    expect(popupTsx).toContain('w-[100px]')
    expect(popupTsx).toContain('h-[36px]')
    expect(popupTsx).toContain('w-[208px]')
    expect(popupTsx).toContain('w-[312px]')
    expect(popupTsx).toContain('!px-[10px] !py-[5px]')
    expect(popupTsx).toContain('border-b border-divider')
    expect(popupTsx).toContain('border-b border-primary')
    expect(popupTsx).toContain('font-bold')
    expect(popupTsx).toContain('leading-[17px]')
    expect(tokens).toContain('--color-title: #353c49;')
    expect(tokens).toContain('--color-divider: #d2d6da;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(popupTsx).toContain('검색하기')
    expect(popupTsx).toContain('role="combobox"')
    expect(popupTsx).toContain('pt-[2px] pr-[6px] pb-0 pl-[8px]')
    expect(popupTsx).toContain('top-[20px]')
    expect(popupTsx).toContain('right-[8px]')
  })

  it('AC-DPIN-001: places the condition label and close icon at the Figma insets', () => {
    expect(popupTsx).toContain('pt-[2px] pr-[6px] pb-0 pl-[8px]')
    expect(popupTsx).toContain('top-[20px] right-[8px]')
  })

  it('AC-DPIN-005: insets the placeholder 10px and the chevron 6px from the Figma edges', () => {
    expect(popupTsx).toContain('pl-[10px]')
    expect(popupTsx).toContain('pt-[2px] pr-[6px] pb-0 pl-[8px]')
  })

  it('AC-DPIN-006: leaves a 6px gap between the select underline and the open list', () => {
    expect(popupTsx).toContain('top-[42px]')
    expect(popupTsx).not.toContain('top-[36px]')
  })

  it('AC-DPIN-007: draws an inset focus ring so it does not cover the input or list', () => {
    expect(popupTsx).toContain('focus-visible:outline-2')
    expect(popupTsx).toContain('focus-visible:outline-primary')
    expect(popupTsx).toContain('focus-visible:outline-offset-[-2px]')
    expect(popupTsx).toContain('focus-visible:rounded-[4px]')
    expect(popupTsx).not.toContain('focus-visible:outline-offset-2')
  })

  it('AC-DPIN-002: keeps 검색하기 at the closed position and overlays the open dropdown', () => {
    expect(popupTsx).toContain('gap-[16px]')
    expect(popupTsx).not.toContain('formMenuOpen')
    expect(popupTsx).not.toContain('gap-[6px]')
    expect(popupTsx).toContain('z-[2]')
    expect(popupTsx).toContain('z-[4]')
  })

  it('AC-DPOS-001: keeps the form gap at 16px so 검색하기 stays at the closed y', () => {
    expect(popupTsx).toContain('gap-[16px]')
    expect(popupTsx).toContain('flex w-[312px] flex-col gap-[16px]')
    expect(popupTsx).not.toContain('formMenuOpen')
  })

  it('AC-DPIN-003: keeps the popup 360×160', () => {
    expect(popupTsx).toContain('w-[360px]')
    expect(popupTsx).toContain('h-[160px]')
  })

  it('AC-DPOP-003: sizes the condition dropdown 100×60 with 30px option rows', () => {
    expect(popupTsx).toContain('h-[60px]')
    expect(popupTsx).toContain('h-[30px]')
    expect(popupTsx).toContain('shadow-[0px_0px_4px_rgba(0,0,0,0.25)]')
    expect(popupTsx).toContain('text-subtitle')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(popupTsx).toContain('DETAIL_SEARCH_OPTIONS')
    expect(popupTsx).toContain('role="listbox"')
  })

  it('AC-AUTO-002: turns off native autocomplete on the detail search form and input', () => {
    expect(popupTsx).toMatch(/<form[\s\S]*?autoComplete="off"/)
    expect(popupTsx).toMatch(/placeholder="검색어 입력"/)
    expect(popupTsx).toMatch(
      /<input[\s\S]*?autoComplete="off"[\s\S]*?placeholder="검색어 입력"/,
    )
  })
})
