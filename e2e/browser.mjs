import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const fontRoot = new URL('../node_modules/@fontsource-variable/noto-sans-kr/', import.meta.url)

// CI에서도 동일한 한글 웹폰트를 사용하고 외부 서버에 요청하지 않는다.
export async function localFont(page) {
  const css = await readFile(new URL('index.css', fontRoot), 'utf8')
  await page.route('https://fonts.googleapis.com/**', async (route) => {
    const name = basename(new URL(route.request().url()).pathname)
    if (name.endsWith('.woff2')) {
      return route.fulfill({ body: await readFile(new URL('files/' + name, fontRoot)), contentType: 'font/woff2',
        headers: { 'access-control-allow-origin': '*' } })
    }
    return route.fulfill({ contentType: 'text/css', body: css.replaceAll('Noto Sans KR Variable', 'Noto Sans KR') })
  })
}

export async function fontsReady(page) {
  const count = await page.evaluate(async () => {
    const faces = await document.fonts.load('500 16px "Noto Sans KR"', '도서 검색')
    await document.fonts.ready
    return faces.length
  })
  assert.ok(count, 'Noto Sans KR 글꼴 누락')
}

export async function openPage(t, options = {}, prepare) {
  const app = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => app.close())
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ locale: 'ko-KR', ...options })
  await localFont(page)
  await prepare?.(page)
  await page.goto(app.resolvedUrls.local[0])
  await page.getByRole('heading', { name: '도서 검색', exact: true }).waitFor()
  await fontsReady(page)
  return page
}
