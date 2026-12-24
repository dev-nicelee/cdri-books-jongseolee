import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const popupCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../features/detail-search/ui/detail-search-popup.module.css',
  ),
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
    expect(popupCss).toContain('width: 360px;')
    expect(popupCss).toContain('height: 160px;')
    expect(popupCss).toContain('background: var(--color-white);')
    expect(popupCss).toContain('border-radius: 8px;')
    expect(popupCss).toContain(
      'box-shadow: 0px 4px 14px 6px rgba(151, 151, 151, 0.15);',
    )
    expect(popupCss).toContain('width: 20px;')
    expect(popupCss).toContain('height: 20px;')
    expect(tokens).toContain('--color-ui-gray: #b1b8c0;')
    expect(popupCss).toContain('color: var(--color-ui-gray);')
    expect(popupTsx).toContain('placeholder="검색어 입력"')
    expect(popupTsx).not.toContain('useEffect')
  })

  it('AC-DPOP-002: sizes the select 100×36, input 208×36, and 검색하기 312×36', () => {
    expect(popupCss).toContain('width: 100px;')
    expect(popupCss).toContain('height: 36px;')
    expect(popupCss).toContain('width: 208px;')
    expect(popupCss).toContain('width: 312px;')
    expect(popupCss).toContain('padding: 5px 10px;')
    expect(popupCss).toContain('border-bottom: 1px solid var(--color-divider);')
    expect(popupCss).toContain('border-bottom: 1px solid var(--color-primary);')
    expect(popupCss).toContain('font-weight: 700;')
    expect(popupCss).toContain('line-height: 17px;')
    expect(tokens).toContain('--color-title: #353c49;')
    expect(tokens).toContain('--color-divider: #d2d6da;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(popupTsx).toContain('검색하기')
    expect(popupTsx).toContain('role="combobox"')
    expect(popupCss).toContain('padding: 2px 6px 0 8px;')
    expect(popupCss).toContain('top: 20px;')
    expect(popupCss).toContain('right: 8px;')
  })

  it('AC-DPIN-001: places the condition label and close icon at the Figma insets', () => {
    expect(popupCss).toMatch(/\.select\s*\{[^}]*padding:\s*2px 6px 0 8px/)
    expect(popupCss).toMatch(/\.close\s*\{[^}]*top:\s*20px/)
    expect(popupCss).toMatch(/\.close\s*\{[^}]*right:\s*8px/)
  })

  it('AC-DPIN-005: insets the placeholder 10px and the chevron 6px from the Figma edges', () => {
    expect(popupCss).toMatch(/\.input\s*\{[^}]*padding:\s*0 0 0 10px/)
    expect(popupCss).toMatch(/\.select\s*\{[^}]*padding:\s*2px 6px 0 8px/)
  })

  it('AC-DPIN-006: leaves a 6px gap between the select underline and the open list', () => {
    expect(popupCss).toMatch(/\.drop\s*\{[^}]*top:\s*42px/)
    expect(popupCss).not.toMatch(/\.drop\s*\{[^}]*top:\s*36px/)
  })

  it('AC-DPIN-007: draws an inset focus ring so it does not cover the input or list', () => {
    expect(popupCss).toMatch(
      /\.select:focus-visible,\s*\.option:focus-visible,\s*\.close:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-primary\)/,
    )
    expect(popupCss).toMatch(
      /\.select:focus-visible,\s*\.option:focus-visible,\s*\.close:focus-visible\s*\{[^}]*outline-offset:\s*-2px/,
    )
    expect(popupCss).toMatch(
      /\.select:focus-visible,\s*\.option:focus-visible,\s*\.close:focus-visible\s*\{[^}]*border-radius:\s*4px/,
    )
    expect(popupCss).not.toMatch(
      /\.select:focus-visible,\s*\.option:focus-visible,\s*\.close:focus-visible\s*\{[^}]*outline-offset:\s*2px/,
    )
  })

  it('AC-DPIN-002: keeps 검색하기 at the closed position and overlays the open dropdown', () => {
    expect(popupCss).toMatch(/\.form\s*\{[^}]*gap:\s*16px/)
    expect(popupCss).not.toContain('.formMenuOpen')
    expect(popupCss).not.toContain('gap: 6px;')
    expect(popupCss).toMatch(/\.filter\s*\{[^}]*z-index:\s*2/)
    expect(popupCss).toMatch(/\.drop\s*\{[^}]*z-index:\s*4/)
    expect(popupTsx).not.toContain('styles.formMenuOpen')
  })

  it('AC-DPOS-001: keeps the form gap at 16px so 검색하기 stays at the closed y', () => {
    expect(popupCss).toMatch(/\.form\s*\{[^}]*gap:\s*16px/)
    expect(popupTsx).toContain('className={styles.form}')
    expect(popupTsx).not.toContain('formMenuOpen')
  })

  it('AC-DPIN-003: keeps the popup 360×160', () => {
    expect(popupCss).toContain('width: 360px;')
    expect(popupCss).toContain('height: 160px;')
  })

  it('AC-DPOP-003: sizes the condition dropdown 100×60 with 30px option rows', () => {
    expect(popupCss).toContain('height: 60px;')
    expect(popupCss).toContain('height: 30px;')
    expect(popupCss).toContain('box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.25);')
    expect(popupCss).toContain('color: var(--color-subtitle);')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(popupTsx).toContain('DETAIL_SEARCH_OPTIONS')
    expect(popupTsx).toContain('role="listbox"')
  })
})
