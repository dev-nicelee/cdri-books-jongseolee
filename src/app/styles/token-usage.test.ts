import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const layoutTsx = readFileSync(
  resolve(import.meta.dirname, '../layouts/app-layout.tsx'),
  'utf8',
)
const buttonTsx = readFileSync(
  resolve(import.meta.dirname, '../../shared/ui/button/button.tsx'),
  'utf8',
)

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
    expect(layoutTsx).not.toMatch(hardcodedColor)
    expect(layoutTsx).toContain('bg-white')
    expect(layoutTsx).toContain('text-title')
    expect(layoutTsx).toContain('after:bg-primary')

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

  it('AC-TW-020: leaves no CSS Modules under src', () => {
    expect(collectModuleCss(resolve(import.meta.dirname, '../..'))).toEqual([])
  })
})
