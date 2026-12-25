/** @vitest-environment node */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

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

describe('production build', () => {
  beforeAll(() => {
    execFileSync('npm', ['run', 'build'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        KAKAO_REST_API_KEY: DUMMY_KEY,
        VITE_KAKAO_REST_API_KEY: DUMMY_KEY,
      },
      stdio: 'pipe',
    })
  }, 30_000)

  it('AC-PROXY-001: does not include the API key string in npm run build output', () => {
    const files = collectFiles('dist')
    expect(files.length).toBeGreaterThan(0)

    for (const file of files) {
      const contents = readFileSync(file, 'utf8')
      expect(contents, file).not.toContain(DUMMY_KEY)
    }
  })

  it('AC-MIME-001 AC-MIME-003: ships HTML and module types with the built SPA', () => {
    const html = readFileSync('dist/index.html', 'utf8')
    const headers = readFileSync('dist/_headers', 'utf8')
    expect(html).toMatch(/<script type="module"[^>]*src="\/static\/[^"]+\.js"/)
    for (const route of ['/', '/favorites']) {
      expect(headers).toContain(route + '\n  Content-Type: text/html; charset=utf-8')
    }
    expect(headers).toContain('/static/*.js\n  Content-Type: text/javascript; charset=utf-8')
    const scripts = collectFiles('dist').filter((file) => file.endsWith('.js'))
    expect(scripts.length).toBeGreaterThan(0)
    for (const file of scripts) {
      expect(file).toMatch(/^dist[/\\]static[/\\][^/\\]+\.js$/)
    }
  })

  it('AC-MIME-002: covers styles and images without overriding API responses', () => {
    const headers = readFileSync('dist/_headers', 'utf8')
    expect(headers).toContain('/static/*.css\n  Content-Type: text/css')
    expect(headers).toContain('/static/*.png\n  Content-Type: image/png')
    expect(headers).toContain('/favicon.svg\n  Content-Type: image/svg+xml')
    expect(headers).not.toMatch(/^\/(?:\*|api)/m)
  })
})
