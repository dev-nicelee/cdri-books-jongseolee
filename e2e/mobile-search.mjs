import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const fontSize = (locator) => locator.evaluate((node) => getComputedStyle(node).fontSize)

test('AC-MOBUI-001/002/003 모바일 한 줄 검색, 검색 기록과 찜 화면', async (t) => {
  const app = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => app.close())
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ isMobile: true, hasTouch: true, locale: 'ko-KR' })
  await page.route('**/api/books?*', (route) => route.fulfill({
    json: { meta: { total_count: 0, pageable_count: 0, is_end: true }, documents: [] },
  }))
  await page.goto(app.resolvedUrls.local[0])
  const search = page.getByPlaceholder('검색어를 입력하세요')
  const detail = button(page, '상세검색')
  const logo = page.getByRole('link', { name: 'CERTICOS BOOKS' })
  const menu = page.getByRole('navigation')
  const title = page.getByRole('heading', { level: 1 })
  await search.waitFor()
  await page.evaluate(() => document.fonts.ready)

  async function checkRow() {
    const a = await search.boundingBox()
    const b = await detail.boundingBox()
    assert.ok(a.x + a.width < b.x)
    assert.equal(a.y + a.height / 2, b.y + b.height / 2)
    assert.ok(b.x + b.width <= page.viewportSize().width)
    assert.ok(await page.locator('main').evaluate((el) => el.scrollWidth <= el.clientWidth))
  }

  for (const width of [320, 375, 390, 414, 767, 768]) {
    await page.setViewportSize({ width, height: 844 })
    if (width === 768) {
      assert.equal(await fontSize(logo), '24px')
      assert.equal(await fontSize(title), '22px')
      continue
    }
    const brand = await logo.boundingBox()
    assert.ok((await menu.boundingBox()).y - brand.y - brand.height >= 16)
    assert.equal(await fontSize(logo), '20px')
    assert.equal(await fontSize(title), '18px')
    assert.equal(await fontSize(search), '16px')
    await checkRow()
  }
  await page.setViewportSize({ width: 320, height: 640 })
  const query = '긴 검색어'.repeat(12)
  await search.fill(query)
  await search.press('Enter')
  await button(page, '상세검색').waitFor()
  await search.tap()
  const history = page.getByRole('list', { name: '검색 기록' })
  await history.waitFor()
  await checkRow()
  await history.getByRole('button', { name: query, exact: true }).tap()
  await history.waitFor({ state: 'hidden' })
  assert.equal(new URL(page.url()).searchParams.get('query'), query)
  await page.getByRole('link', { name: '내가 찜한 책' }).tap()
  await page.getByRole('heading', { name: '내가 찜한 책' }).waitFor()
  assert.equal(await fontSize(title), '18px')
})
