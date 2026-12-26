import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const hardcodedColor =
  /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(|hsla?\(|(?<![\w-])(?:white|black|red|blue|gray|grey)(?![\w-])/

// AC-UI-006
describe('token-only colors', () => {
  it('does not hardcode color values in header and button styles', () => {
    for (const file of ['../layouts/app-layout.tsx', '../../shared/ui/button/button.tsx']) {
      expect(readFileSync(resolve(import.meta.dirname, file), 'utf8')).not.toMatch(hardcodedColor)
    }
  })
})
