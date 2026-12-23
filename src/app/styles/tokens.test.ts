import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(resolve(import.meta.dirname, './tokens.css'), 'utf8')

describe('AC-UI-001 design tokens', () => {
  it('keeps Figma color codes in CSS variables', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(tokens).toContain('--color-red: #e84118;')
    expect(tokens).toContain('--color-gray: #dadada;')
    expect(tokens).toContain('--color-light-gray: #f2f4f6;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(tokens).toContain('--color-black: #222222;')
    expect(tokens).toContain('--color-title: #353c49;')
    expect(tokens).toContain('--color-heading: #1a1e27;')
    expect(tokens).toContain('--color-text: #6d7582;')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
  })

  it('AC-UI-039: keeps Noto Sans KR and copied text style sizes', () => {
    expect(tokens).toContain("--font-family-sans: 'Noto Sans KR', sans-serif;")
    expect(tokens).toContain('--font-title1-size: 24px;')
    expect(tokens).toContain('--font-title2-size: 22px;')
    expect(tokens).toContain('--font-title3-size: 18px;')
    expect(tokens).toContain('--font-body1-size: 20px;')
    expect(tokens).toContain('--font-caption-size: 16px;')
    expect(tokens).toContain('--font-caption-medium-size: 14px;')
    expect(tokens).toContain('--font-tiny-size: 10px;')
  })
})
