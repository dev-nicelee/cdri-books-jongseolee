/** @vitest-environment node */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createServer, preview } from 'vite'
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

  it.each(['개발', '미리보기'])('Vite %s 서버에서 검색어가 비어 있으면 프록시가 400을 반환한다', async (mode) => {
    const options = { host: '127.0.0.1', port: 0 }
    const server = mode === '개발'
      ? await (await createServer({ server: options })).listen()
      : await preview({ preview: options })

    try {
      const url = new URL('/api/books', server.resolvedUrls?.local[0])
      const response = await fetch(url)
      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ message: '검색어가 필요해요' })
    } finally {
      await server.close()
    }
  })

  // AC-PROXY-001
  it('빌드 결과물에 API 키가 포함되지 않는다', () => {
    const files = collectFiles('dist')
    expect(files.length).toBeGreaterThan(0)

    for (const file of files) {
      const contents = readFileSync(file, 'utf8')
      expect(contents, file).not.toContain(DUMMY_KEY)
    }
  })

  // AC-MIME-001 AC-MIME-003
  it('두 화면의 HTML과 자바스크립트 모듈에 올바른 콘텐츠 유형을 지정한다', () => {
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

  // AC-MIME-002
  it('스타일과 이미지의 콘텐츠 유형을 지정하고 API 응답은 그대로 둔다', () => {
    const headers = readFileSync('dist/_headers', 'utf8')
    expect(headers).toContain('/static/*.css\n  Content-Type: text/css')
    expect(headers).toContain('/static/*.png\n  Content-Type: image/png')
    expect(headers).toContain('/favicon.svg\n  Content-Type: image/svg+xml')
    expect(headers).not.toMatch(/^\/(?:\*|api)/m)
  })
})
