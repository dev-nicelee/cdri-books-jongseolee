import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const headerCss = readFileSync(
  resolve(import.meta.dirname, '../layouts/app-layout.module.css'),
  'utf8',
)
const buttonTsx = readFileSync(
  resolve(import.meta.dirname, '../../shared/ui/button/button.tsx'),
  'utf8',
)

const hardcodedColor =
  /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(|hsla?\(|(?<![\w-])(?:white|black|red|blue|gray|grey)(?![\w-])/

describe('AC-UI-006 token-only colors', () => {
  it('does not hardcode color values in header and button styles', () => {
    expect(headerCss).not.toMatch(hardcodedColor)
    expect(headerCss).toContain('var(--color-')

    expect(buttonTsx).not.toMatch(hardcodedColor)
    expect(buttonTsx).toContain('bg-primary')
    expect(buttonTsx).toContain('text-white')
    expect(buttonTsx).toContain('bg-light-gray')
    expect(buttonTsx).toContain('text-title')
    expect(buttonTsx).toContain('border-gray')
    expect(buttonTsx).toContain('bg-white')
    expect(buttonTsx).toContain('text-text')
    expect(buttonTsx).not.toContain('border border-transparent')
  })
})
