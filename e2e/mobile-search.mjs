import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openPage } from './browser.mjs'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const fontSize = (locator) => locator.evaluate((node) => getComputedStyle(node).fontSize)

function openMobileSearch(t) {
  return openPage(t, { isMobile: true, hasTouch: true }, (page) =>
    page.route('**/api/books?*', (route) => route.fulfill({
      json: { meta: { total_count: 0, pageable_count: 0, is_end: true }, documents: [] },
    })),
  )
}

// AC-SHEETCSS-001/002
test('앱이 먼저 시작하고 CSS가 뒤늦게 적용돼도 모바일 시트를 연다', async (t) => {
  // WebKit의 로드 순서를 Chromium에서도 재현할 수 있게 실제 빌드 CSS 적용만 늦춘다.
  let css
  const page = await openPage(t, {
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  }, p => p.route('**/static/*.css', async route => {
    const response = await route.fetch()
    css = await response.text()
    await route.fulfill({ contentType: 'text/css', body: '' })
  }))
  assert.ok(css)
  await page.addStyleTag({ content: css })
  await button(page, '상세검색').tap()
  const dialog = page.getByRole('dialog')
  assert.ok(await dialog.evaluate(el => el.matches(':modal')))
  await dialog.getByText('저자명', { exact: true }).tap()
  await dialog.getByRole('textbox').fill('한강')
  await page.setViewportSize({ width: 768, height: 844 })
  assert.equal(await dialog.getByRole('combobox').innerText(), '저자명')
  await page.setViewportSize({ width: 767, height: 844 })
  assert.ok(await dialog.getByRole('radio', { name: '저자명' }).isChecked())
  assert.equal(await dialog.getByRole('textbox').inputValue(), '한강')
})

// AC-MOBUI-001/002/003
test('모바일 한 줄 검색, 검색 기록과 찜 화면', async (t) => {
  const page = await openMobileSearch(t)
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
  await button(page, '검색').tap()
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

// AC-MOBSHEET-001/002
test('하단 시트만 조작하고 취소하면 조건과 포커스 복원', async (t) => {
  const page = await openMobileSearch(t)
  await page.setViewportSize({ width: 390, height: 844 })
  const open = button(page, '상세검색')
  const sheet = page.getByRole('dialog', { name: '상세 검색' })
  const input = sheet.getByRole('textbox')
  const search = button(page, '검색하기')
  const main = page.getByPlaceholder('검색어를 입력하세요')
  await main.fill('기존 검색')
  await main.press('Enter')
  await page.waitForURL((url) => url.searchParams.get('query') === '기존 검색')
  const initialUrl = page.url()
  const history = () => page.evaluate(() => localStorage.getItem('cdri-books.search-history'))
  const initialHistory = await history()

  for (const cancel of ['닫기', '배경', 'Escape']) {
    await open.tap()
    assert.ok(await sheet.evaluate((el) => el.matches(':modal')))
    assert.ok(await sheet.getByRole('radio', { name: '제목' }).evaluate(
      (radio) => radio.checked && radio === document.activeElement,
    ))
    await input.fill('   ')
    assert.ok(await search.isDisabled())
    await sheet.getByText('출판사', { exact: true }).tap()
    await input.fill('취소할 검색')
    if (cancel === '배경') await page.touchscreen.tap(30, 110)
    else if (cancel === '닫기') await button(page, '상세 검색 닫기').tap()
    else await page.keyboard.press('Escape')
    await sheet.waitFor({ state: 'hidden' })
    assert.ok(await open.evaluate((el) => el === document.activeElement))
    assert.equal(page.url(), initialUrl)
    assert.equal(await history(), initialHistory)
  }
})

// AC-MOBSHEET-002/003
test('조건과 입력 보존, 낮은 화면 제출, 데스크톱 전환', async (t) => {
  const page = await openMobileSearch(t)
  const resize = (width, height) => page.setViewportSize({ width, height })
  await resize(320, 640)
  const sheet = page.getByRole('dialog')
  const input = sheet.getByRole('textbox')
  const open = button(page, '상세검색')
  for (const [name, target] of [['저자명', 'person'], ['출판사', 'publisher'], ['제목', 'title']]) {
    await open.tap()
    await sheet.getByText(name, { exact: true }).tap()
    await input.fill('  검색어  ')
    await resize(768, 640)
    const select = sheet.getByRole('combobox')
    assert.equal(await select.innerText(), name)
    assert.equal(await input.inputValue(), '  검색어  ')
    await resize(320, 228)
    assert.ok(await sheet.getByRole('radio', { name }).isChecked())
    await page.waitForFunction(() => {
      const dialog = document.querySelector('dialog:modal')
      return dialog && dialog.getBoundingClientRect().top >= 0
    })
    assert.equal(await input.inputValue(), '  검색어  ')
    if (target === 'title') await input.press('Enter')
    else await button(page, '검색하기').tap()
    await sheet.waitFor({ state: 'hidden' })
    const params = new URL(page.url()).searchParams
    assert.equal(params.get('query'), '검색어')
    assert.equal(params.get('target'), target)
    await resize(320, 640)
  }
})

// AC-MOBSHEET-004
test('손잡이 터치 이동, 취소와 닫기 경계', async (t) => {
  const page = await openMobileSearch(t)
  await page.setViewportSize({ width: 390, height: 844 })
  const open = button(page, '상세검색')
  const sheet = page.getByRole('dialog')
  const input = sheet.getByRole('textbox')
  const url = page.url()
  await open.tap()
  await sheet.getByText('저자명', { exact: true }).tap()
  await input.fill('작성 중')
  const { x, y, width } = await sheet.boundingBox()

  // Playwright의 tap만으로는 실제 포인터 캡처와 touchcancel을 검증할 수 없다.
  const client = await page.context().newCDPSession(page)
  const touch = (type, dy, dx = 0) => client.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: dy === undefined ? [] : [{ x: x + width / 2 + dx, y: y + 14 + dy }],
  })
  const at = (top) => page.waitForFunction(
    (target) => document.querySelector('dialog:modal')?.getBoundingClientRect().top === target,
    top, { timeout: 2000 },
  )

  for (const [dy, dx, offset, end] of [
    [63, 0, 63, 'touchEnd'],
    [88, 0, 88, 'touchCancel'],
    [-70, 0, 0, 'touchEnd'],
    [70, 105, 0, 'touchEnd'],
  ]) {
    await touch('touchStart', 0)
    await touch('touchMove', dy, dx)
    await at(y + offset)
    await touch(end)
    await at(y)
    assert.equal(await input.inputValue(), '작성 중')
    assert.ok(await sheet.getByRole('radio', { name: '저자명' }).isChecked())
  }
  await touch('touchStart', (await input.boundingBox()).y - y)
  await touch('touchMove', 230)
  await touch('touchEnd')
  await at(y)
  await touch('touchStart', 0)
  await touch('touchMove', 64)
  await at(y + 64)
  await touch('touchEnd')
  await sheet.waitFor({ state: 'hidden', timeout: 2000 })
  assert.ok(await open.evaluate((el) => el === document.activeElement))
  assert.equal(page.url(), url)
  assert.equal(await page.evaluate(() => localStorage.getItem('cdri-books.search-history')), null)
})

// AC-DFLOW-001/002/004
test('데스크톱에서 열어 둔 조건 메뉴가 모바일 왕복 후 다시 열리지 않는다', async (t) => {
  const page = await openMobileSearch(t)
  const resize = width => page.setViewportSize({ width, height: 844 })
  await resize(1100)
  const trigger = button(page, '상세검색')
  await trigger.click()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('textbox')
  const field = dialog.getByRole('combobox')
  await input.fill('한강')
  await field.press('ArrowDown')
  assert.equal(await field.getAttribute('aria-activedescendant'), 'detail-option-person')

  await resize(390)
  await dialog.getByText('저자명', { exact: true }).tap()
  assert.ok(await dialog.getByRole('radio', { name: '저자명' }).isChecked())
  await resize(1100)
  assert.equal(await field.innerText(), '저자명')
  assert.equal(await input.inputValue(), '한강')
  assert.equal(await field.getAttribute('aria-expanded'), 'false')
  assert.equal(await field.getAttribute('aria-activedescendant'), null)
  assert.equal(await dialog.getByRole('listbox').count(), 0)

  await field.press('ArrowDown')
  await page.keyboard.press('Escape')
  assert.equal(await field.getAttribute('aria-expanded'), 'false')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.ok(await trigger.evaluate(el => el === document.activeElement))
})
