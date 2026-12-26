/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it, vi } from 'vitest'

const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, ''))

// AC-CF-001
it('Worker가 정적 파일과 검색 API를 구분하고 카카오 키를 필수로 요구한다', () => {
  expect(config.main).toBe('./server/worker.ts')
  expect(config.name).toBe('cdri-books')
  expect(config.assets).toMatchObject({
    directory: './dist',
    binding: 'ASSETS',
    not_found_handling: 'single-page-application',
    run_worker_first: ['/api/*'],
  })
  expect(config.secrets.required).toContain('KAKAO_REST_API_KEY')
})

it('Worker가 검색에만 서버 키를 사용하고 찜 화면은 정적 파일로 제공한다', async ({ onTestFinished }) => {
  const { default: worker } = await import(resolve(config.main))
  const kakao = vi.fn(async () => Response.json({ documents: [] }))
  vi.stubGlobal('fetch', kakao)
  onTestFinished(() => {
    vi.unstubAllGlobals()
  })
  const assets = vi.fn(async () => new Response('앱 화면'))
  const env = { ASSETS: { fetch: assets }, KAKAO_REST_API_KEY: 'test-key' }

  for (const path of ['/api/books', '/api/books/next']) {
    const request = new Request(`https://example.org${path}?query=test`)
    const search = await worker.fetch(request, env)
    expect(await search.json()).toEqual({ documents: [] })
  }
  expect(kakao).toHaveBeenCalledWith('https://dapi.kakao.com/v3/search/book?query=test', {
    headers: { Authorization: ['KakaoAK', env.KAKAO_REST_API_KEY].join(' ') },
  })
  expect(assets).not.toHaveBeenCalled()

  for (const path of ['/favorites', '/api/bookshelf?query=test']) {
    const request = new Request(new URL(path, 'https://example.org'))
    const page = await worker.fetch(request, env)
    expect(await page.text()).toBe('앱 화면')
    expect(assets).toHaveBeenCalledWith(request)
  }
  expect(kakao).toHaveBeenCalledTimes(2)
})
