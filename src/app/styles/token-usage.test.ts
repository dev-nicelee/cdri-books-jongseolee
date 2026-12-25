import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const hardcodedColor =
  /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(|hsla?\(|(?<![\w-])(?:white|black|red|blue|gray|grey)(?![\w-])/

function collectModuleCss(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return collectModuleCss(path)
    }
    return name.endsWith('.module.css') ? [path] : []
  })
}

describe('AC-UI-006 token-only colors', () => {
  it('does not hardcode color values in header and button styles', () => {
    for (const file of ['../layouts/app-layout.tsx', '../../shared/ui/button/button.tsx']) {
      expect(readFileSync(resolve(import.meta.dirname, file), 'utf8')).not.toMatch(hardcodedColor)
    }
  })

  it('AC-TW-020: leaves no CSS Modules under src', () => {
    expect(collectModuleCss(resolve(import.meta.dirname, '../..'))).toEqual([])
  })
})
