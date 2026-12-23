import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = [
  resolve(import.meta.dirname, '../layouts/app-layout.module.css'),
  resolve(import.meta.dirname, '../../shared/ui/button/button.module.css'),
]

const hardcodedColor =
  /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(|hsla?\(|(?<![\w-])(?:white|black|red|blue|gray|grey)(?![\w-])/

describe('AC-UI-006 token-only colors', () => {
  it('does not hardcode color values in header and button styles', () => {
    for (const file of files) {
      const css = readFileSync(file, 'utf8')
      expect(css, file).not.toMatch(hardcodedColor)
      expect(css).toContain('var(--color-')
    }
  })
})
