/** @vitest-environment node */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const DUMMY_KEY = 'cdri-proxy-dummy-key-9f3a7c'

function collectFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      return collectFiles(path)
    }
    return [path]
  })
}

describe('AC-PROXY-001 build artifact', () => {
  it('does not include the API key string in npm run build output', () => {
    execFileSync('npm', ['run', 'build'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        KAKAO_REST_API_KEY: DUMMY_KEY,
        VITE_KAKAO_REST_API_KEY: DUMMY_KEY,
      },
      stdio: 'pipe',
    })

    const files = collectFiles('dist')
    expect(files.length).toBeGreaterThan(0)

    for (const file of files) {
      const contents = readFileSync(file, 'utf8')
      expect(contents, file).not.toContain(DUMMY_KEY)
    }
  })
})
