import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(resolve(import.meta.dirname, './tokens.css'), 'utf8')
const globalCss = readFileSync(resolve(import.meta.dirname, './global.css'), 'utf8')
const indexHtml = readFileSync(resolve(import.meta.dirname, '../../../index.html'), 'utf8')

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'dist-ssr'])
const TEXT_FILE = /\.(ts|tsx|js|mjs|cjs|css|json|md|html|yml|yaml|example|txt)$/

function collectFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP_DIRS.has(name)) {
      return []
    }

    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return collectFiles(path)
    }

    return TEXT_FILE.test(name) || name === '.env.example' ? [path] : []
  })
}

// AC-UI-001
describe('design tokens', () => {
  it('keeps Style board color codes in CSS variables', () => {
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(tokens).toContain('--color-red: #e84118;')
    expect(tokens).toContain('--color-gray: #dadada;')
    expect(tokens).toContain('--color-ui-gray: #b1b8c0;')
    expect(tokens).toContain('--color-light-gray: #f2f4f6;')
    expect(tokens).toContain('--color-divider: #d2d6da;')
    expect(tokens).toContain('--color-white: #ffffff;')
    expect(tokens).toContain('--color-black: #222222;')
    expect(tokens).toContain('--color-title: #353c49;')
    expect(tokens).toContain('--color-text: #6d7582;')
    expect(tokens).toContain('--color-subtitle: #8d94a0;')
    expect(tokens).not.toContain('--color-primary-strong')
    expect(tokens).not.toContain('--color-red-strong')
  })
})

// AC-TYPO-001
describe('Noto Sans KR', () => {
  it('sets the body font to Noto Sans KR and loads that family', () => {
    expect(tokens).toContain("--font-family-sans: 'Noto Sans KR', sans-serif;")
    expect(globalCss).toContain('font-family: var(--font-family-sans);')
    expect(indexHtml).toContain('family=Noto+Sans+KR')
  })

  it('does not keep the previous webfont settings in the repository', () => {
    const banned = ['Preten', 'dard'].join('')
    const files = collectFiles('.')
    expect(files.length).toBeGreaterThan(0)

    for (const file of files) {
      const contents = readFileSync(file, 'utf8')
      expect(contents, file).not.toMatch(new RegExp(banned, 'i'))
    }
  })
})

// AC-TYPO-002
describe('Style board text styles', () => {
  it('keeps Title, Body, Caption, and Small tokens', () => {
    expect(tokens).toContain('--font-title1-size: 24px;')
    expect(tokens).toContain('--font-title1-line: 24px;')
    expect(tokens).toContain('--font-title1-weight: var(--font-weight-bold);')
    expect(tokens).toContain('--font-title2-size: 22px;')
    expect(tokens).toContain('--font-title2-line: 24px;')
    expect(tokens).toContain('--font-title2-weight: var(--font-weight-bold);')
    expect(tokens).toContain('--font-title3-size: 18px;')
    expect(tokens).toContain('--font-title3-line: 18px;')
    expect(tokens).toContain('--font-title3-weight: var(--font-weight-bold);')
    expect(tokens).toContain('--font-body1-size: 20px;')
    expect(tokens).toContain('--font-body1-line: 20px;')
    expect(tokens).toContain('--font-body1-weight: var(--font-weight-medium);')
    expect(tokens).toContain('--font-body2-size: 14px;')
    expect(tokens).toContain('--font-body2-line: 14px;')
    expect(tokens).toContain('--font-body2-weight: var(--font-weight-medium);')
    expect(tokens).toContain('--font-body2-bold-size: 14px;')
    expect(tokens).toContain('--font-body2-bold-line: 14px;')
    expect(tokens).toContain('--font-body2-bold-weight: var(--font-weight-bold);')
    expect(tokens).toContain('--font-caption-size: 16px;')
    expect(tokens).toContain('--font-caption-line: 16px;')
    expect(tokens).toContain('--font-caption-weight: var(--font-weight-medium);')
    expect(tokens).toContain('--font-small-size: 10px;')
    expect(tokens).toContain('--font-small-line: 10px;')
    expect(tokens).toContain('--font-small-weight: var(--font-weight-medium);')
  })
})
