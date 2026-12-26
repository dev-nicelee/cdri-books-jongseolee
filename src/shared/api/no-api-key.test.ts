import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'dist-ssr'])
const TEXT_FILE =
  /\.(ts|tsx|js|mjs|cjs|css|json|jsonc|md|html|yml|yaml|example|txt)$/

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

// AC-API-004
describe('repository secrets', () => {
  it('does not store an API key in repository files', () => {
    const files = collectFiles('.')

    expect(files.length).toBeGreaterThan(0)

    for (const file of files) {
      const contents = readFileSync(file, 'utf8')
      expect(contents, file).not.toMatch(/KakaoAK[ \t]+[A-Za-z0-9]/)
      expect(contents, file).not.toMatch(/KAKAO_REST_API_KEY[ \t]*=[ \t]*\S+/)
    }
  })
})
