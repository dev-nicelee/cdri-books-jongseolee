/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function readWranglerConfig() {
  const raw = readFileSync('wrangler.jsonc', 'utf8')
  const withoutComments = raw.replace(/^\s*\/\/.*$/gm, '')
  return JSON.parse(withoutComments) as {
    name: string
    main: string
    assets: {
      directory: string
      binding: string
      not_found_handling: string
      run_worker_first: string[]
    }
    secrets: { required: string[] }
  }
}

describe('AC-CF-001 Cloudflare Worker config', () => {
  it('serves the Vite SPA and keeps the Kakao key as a Worker secret', () => {
    const config = readWranglerConfig()
    const worker = readFileSync('worker/index.ts', 'utf8')
    const viteConfig = readFileSync('vite.config.ts', 'utf8')

    expect(config.name).toBe('cdri-books')
    expect(config.main).toBe('./worker/index.ts')
    expect(config.assets.directory).toBe('./dist')
    expect(config.assets.binding).toBe('ASSETS')
    expect(config.assets.not_found_handling).toBe('single-page-application')
    expect(config.assets.run_worker_first).toEqual(['/api/*'])
    expect(config.secrets.required).toEqual(['KAKAO_REST_API_KEY'])
    expect(worker).toContain('env.KAKAO_REST_API_KEY')
    expect(worker).not.toContain('VITE_')
    expect(viteConfig).toContain('configureServer')
    expect(viteConfig).toContain('configurePreviewServer')
    expect(viteConfig).toContain('book-search-middleware')
  })
})
