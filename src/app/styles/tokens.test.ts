import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(resolve(import.meta.dirname, './tokens.css'), 'utf8')

describe('AC-UI-001 design tokens', () => {
  it('keeps Style board color codes in CSS variables', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(tokens).toContain('--color-red: #e84118;')
    expect(tokens).toContain('--color-gray: #dadada;')
    expect(tokens).toContain('--color-light-gray: #f2f4f6;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(tokens).toContain('--color-black: #222222;')
    expect(tokens).toContain('--color-title: #353c49;')
    expect(tokens).toContain('--color-text: #6d7582;')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
  })

  it('keeps typography size tokens', () => {
    expect(tokens).toContain('--font-size-title: 24px;')
    expect(tokens).toContain('--font-size-subtitle: 20px;')
    expect(tokens).toContain('--font-size-body: 16px;')
    expect(tokens).toContain('--font-size-caption: 14px;')
    expect(tokens).toContain('--font-size-small: 12px;')
  })
})
