import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openPage, fontsReady } from './browser.mjs'
import { documents, mockBooks } from './books.mjs'

const desktop = { viewport: { width: 1920, height: 1080 } }
const primary = 'rgb(72, 128, 238)'
const white = 'rgb(255, 255, 255)'
const muted = 'rgb(109, 117, 130)'
const gray = 'rgb(242, 244, 246)'
const button = (page, name) => page.getByRole('button', { name, exact: true })
const text = (page, name) => page.getByText(name, { exact: true })
const box = (node) => node.boundingBox()
const center = (b) => b.x + b.width / 2

async function size(node, width, height) {
  const b = await box(node)
  assert.deepEqual([b.width, b.height], [width, height], node.toString())
  return b
}

async function css(node, expected, pseudo = null) {
  const actual = await node.evaluate((el, [keys, pseudo]) => {
    const style = getComputedStyle(el, pseudo)
    return Object.fromEntries(keys.map(key => [key, style[key]]))
  }, [Object.keys(expected), pseudo])
  assert.deepEqual(actual, expected, node.toString())
}

async function search(page) {
  const input = page.getByPlaceholder('검색어를 입력하세요')
  await input.fill('도서')
  await input.press('Enter')
  await page.getByRole('article').last().waitFor()
  await fontsReady(page)
}

// AC-HDR-001~003, AC-HDRUI-001/002/004, AC-STICKY-001, AC-LAYOUT-SCROLL-001
async function header(page, current) {
  const bar = page.getByRole('banner')
  const logo = page.getByRole('link', { name: 'CERTICOS BOOKS' })
  const nav = page.getByRole('navigation')
  const links = nav.getByRole('link')
  const width = page.viewportSize().width
  const mobile = width < 768
  await css(bar, { backgroundColor: white, position: 'sticky' })
  assert.equal((await box(bar)).width, width)
  const link = nav.getByRole('link', { name: current })
  // AC-TVSTYLE-004
  const inactive = links.filter({ hasNotText: current })
  await css(inactive, { backgroundColor: 'rgba(0, 0, 0, 0)' }, '::after')
  const underline = await link.evaluate(el => getComputedStyle(el, '::after').width)
  await css(link, { height: '2px', backgroundColor: primary, bottom: mobile ? '-6px' : '-8px' }, '::after')
  assert.ok(Math.abs(parseFloat(underline) - (await box(link)).width) < 0.1)
  if (mobile) return
  const brand = await box(logo)
  assert.equal((await box(bar)).height, 80)
  assert.ok(brand.x + brand.width <= (await box(nav)).x)
  const [a, b] = await Promise.all([box(links.first()), box(links.last())])
  assert.equal(b.x - a.x - a.width, 56)
  assert.ok(Math.abs(center(await box(nav)) - center(await box(page.locator('section').first()))) < 1)
  await css(logo, { fontSize: '24px', fontWeight: '700', lineHeight: '24px' })
  await css(link, { fontSize: '20px', fontWeight: '500', lineHeight: '20px' })
  if (width === 1920) assert.ok(Math.abs(brand.x - 160) < 2)
}

// AC-EMPTY-001~003, AC-EMPTY-WIDE-001, AC-COUNT-001, AC-MARGIN-001~004, AC-TYPO-003
async function empty(page, title) {
  const h1 = page.getByRole('heading', { name: title, exact: true })
  await h1.waitFor()
  await fontsReady(page)
  await header(page, title)
  await css(h1, { fontSize: '22px', lineHeight: '24px', fontWeight: '700', color: 'rgb(26, 30, 39)' })
  const heading = await box(h1)
  const column = await box(page.locator('main section').first())
  assert.equal(column.width, 960)
  assert.equal(heading.y, 160)
  assert.equal(heading.x, column.x)
  const count = page.locator('p[aria-live="polite"]')
  assert.equal((await box(count)).x, column.x)
  await css(count, { columnGap: '16px', fontSize: '16px', lineHeight: '24px', fontWeight: '500' })
  await css(text(count, '0'), { color: primary })
  const state = page.getByRole('status')
  const bounds = await size(state, 160, 120)
  assert.equal(center(bounds), center(column))
  const icon = state.locator('img[alt=""]')
  await size(icon, 80, 80)
  assert.equal(await icon.evaluate(el => el.naturalWidth), 160)
  await css(state.locator('p'), { color: muted, fontSize: '16px', fontWeight: '500', textAlign: 'center', marginTop: '24px' })
  const counter = await box(count)
  const favorites = title === '내가 찜한 책'
  if (favorites) assert.equal(counter.y - heading.y - heading.height, 16)
  assert.equal(bounds.y - counter.y - counter.height, favorites ? 93 : 120)
}

// AC-RENDER-003 AC-SBOX-001~006 AC-HISTUI-001~003
test('검색창과 최근 검색어, 찜 화면의 배치와 포커스를 확인한다', async t => {
  const page = await openPage(t, desktop, mockBooks)
  await empty(page, '도서 검색')
  const skip = page.getByRole('link', { name: '본문으로 건너뛰기' })
  assert.ok((await box(skip)).y < 0)
  await page.keyboard.press('Tab')
  assert.equal((await box(skip)).y, 8)
  const form = page.locator('form')
  const input = page.getByPlaceholder('검색어를 입력하세요')
  const origin = await box(page.locator('h1'))
  const field = await size(form, 480, 50)
  assert.equal(field.x, origin.x)
  assert.equal(field.y - origin.y, 52)
  const action = button(page, '상세검색')
  const trigger = await size(action, 72, 35)
  assert.equal(trigger.x - field.x, 496)
  assert.equal(trigger.y - origin.y, 61)
  await css(action, { color: 'rgb(141, 148, 160)', borderRadius: '8px', backgroundColor: white, fontSize: '14px', lineHeight: '14px', minHeight: '35px', padding: '5px 10px' })
  await css(form, { backgroundColor: gray, borderRadius: '100px' })
  await css(input, { padding: '2px 0px 0px', fontSize: '16px', fontWeight: '500' })
  const icon = await size(form.locator('svg'), 30, 30)
  const fieldText = await box(input)
  assert.equal(icon.y + 15, fieldText.y + fieldText.height / 2)
  assert.equal(fieldText.x - field.x, 51)
  await css(form.locator('circle'), { strokeWidth: '2.2px', r: '7.8px', cx: '13.9px', cy: '14.9px' })
  for (const open of [false, true]) {
    if (open) {
      await page.evaluate(() => localStorage.setItem('cdri-books.search-history', JSON.stringify(['노르웨이 숲', '무라카미 하루키'])))
      await page.reload()
      await input.waitFor()
    }
    await input.click()
    await css(form, { outlineStyle: 'none' })
    if (open) {
      const list = page.getByRole('list', { name: '검색 기록' })
      await list.waitFor()
      await fontsReady(page)
      const panel = await size(form, 480, 153)
      assert.equal(panel.y, field.y)
      await css(form, { borderRadius: '24px' })
      await css(list, { backgroundColor: gray, borderRadius: '0px 0px 24px 24px' })
      await size(list, 480, 103)
      const close = button(page, '노르웨이 숲 검색 기록 삭제')
      assert.equal((await size(close, 24, 24)).x, panel.x + 431)
      await size(close.locator('svg'), 16, 16)
      await css(close.locator('path'), { strokeWidth: '1.8px', strokeLinecap: 'round' })
    }
    await input.press(open ? 'ArrowDown' : 'ArrowLeft')
    await css(form, { outlineColor: primary, outlineWidth: '2px' })
  }
  await page.getByRole('link', { name: '내가 찜한 책' }).click()
  await empty(page, '내가 찜한 책')
})

// AC-FIG-001
test('공백이 있는 한글 제목과 책 소개가 시안의 폭에 들어간다', async t => {
  // 한글 36자와 공백 11개는 Noto Sans KR 10px에서 약 356px이다.
  // 한국어용 넓은 공백을 쓰면 362px로 늘어나 마지막 단어가 꺾인다.
  const book = { ...documents[0], title: '고양이를 버리다', contents: '도서관 '.repeat(12).trim() }
  const page = await openPage(t, desktop, p => mockBooks(p, [book]))
  await search(page)
  const row = page.getByRole('article')
  await row.getByRole('button', { name: / 상세보기$/ }).click()
  const intro = text(row, book.contents)
  await intro.waitFor()
  await fontsReady(page)
  // Linux는 글자마다 폭을 반올림하므로 한글 전체 폭 대신 공백을 직접 잰다.
  const spaceWidth = locator => locator.evaluate(el => {
    const index = el.textContent.indexOf(' ')
    const range = document.createRange()
    range.setStart(el.firstChild, index)
    range.setEnd(el.firstChild, index + 1)
    return range.getBoundingClientRect().width
  })
  const titleSpace = await spaceWidth(row.getByRole('heading'))
  const introSpace = await spaceWidth(intro)
  assert.ok(Math.abs(titleSpace - 4.1) < 0.3, String(titleSpace))
  assert.ok(Math.abs(introSpace - 2.25) < 0.3, String(introSpace))
  await size(intro, 360, 180)
  await css(intro, { fontSize: '10px', lineHeight: '16px', letterSpacing: 'normal' })
  const lines = await intro.evaluate(el => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return new Set(Array.from(range.getClientRects(), rect => rect.y)).size
  })
  assert.equal(lines, 1)
})

// AC-WIDGET-001/002
test('찜 해제 후 상세검색 조건과 검색 목록의 펼침 상태가 유지된다', async t => {
  const page = await openPage(t, desktop, mockBooks)
  const title = documents[0].title
  const expand = button(page, title + ' 상세보기')
  const input = page.getByPlaceholder('검색어를 입력하세요')

  await button(page, '상세검색').click()
  await page.getByRole('combobox', { name: '검색 조건' }).click()
  await page.getByRole('option', { name: '저자명' }).click()
  await page.getByPlaceholder('검색어 입력').fill('하루키')
  await button(page, '검색하기').click()
  await expand.click()
  await button(page, title + ' 찜하기').click()
  await page.getByRole('link', { name: '내가 찜한 책' }).click()
  await page.getByRole('heading', { name: '내가 찜한 책' }).waitFor()
  assert.equal(await expand.getAttribute('aria-expanded'), 'false')
  await button(page, title + ' 찜 해제').click()
  await text(page, '찜한 책이 없습니다.').waitFor()

  await page.getByRole('link', { name: '도서 검색' }).click()
  await button(page, title + ' 찜하기').waitFor()
  assert.equal(await expand.getAttribute('aria-expanded'), 'true')
  assert.equal(await input.inputValue(), '하루키')
  assert.equal(new URL(page.url()).searchParams.get('target'), 'person')
  await input.click()
  await button(page, '하루키').click()
  await page.waitForURL(url =>
    url.searchParams.get('query') === '하루키' && !url.searchParams.has('target'),
  )
  assert.equal(await expand.getAttribute('aria-expanded'), 'false')
})

async function coverAndHeart(row, expanded, fallback) {
  const cover = row.getByRole('img')
  const dimensions = expanded ? [210, 280] : [48, 68]
  if (fallback) await row.getByRole('img', { name: /대체 이미지$/ }).waitFor()
  else await cover.evaluate(img => img.decode())
  const bounds = await size(cover, ...dimensions)
  assert.deepEqual(await cover.evaluate(el => [el.parentElement.offsetWidth, el.parentElement.offsetHeight]), dimensions)
  const heart = row.getByRole('button', { name: / 찜하기$| 찜 해제$/ })
  const iconSize = expanded ? 24 : 16
  const icon = await size(heart.locator('svg'), iconSize, iconSize)
  assert.deepEqual([icon.x - bounds.x, icon.y - bounds.y], expanded ? [178, 8] : [32, 0])
  await css(heart, { width: '44px', height: '44px' }, '::after')
  await heart.scrollIntoViewIfNeeded()
  assert.ok(await heart.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return [-21, 21].every(dx => [-21, 21].every(dy =>
      el.contains(document.elementFromPoint(rect.x + rect.width / 2 + dx, rect.y + rect.height / 2 + dy))))
  }))
  return bounds
}

// AC-RENDER-001/002 AC-ROW-001~004 AC-HEART-001~005
test('표지를 불러오지 못해도 상세보기와 찜 목록을 사용할 수 있다', async t => {
  const page = await openPage(t, desktop, mockBooks)
  await search(page)
  const rows = page.getByRole('article')
  for (const i of [0, 1, 2]) {
    const row = rows.nth(i)
    const book = documents[i]
    const bounds = await size(row, 960, 100)
    const cover = await coverAndHeart(row, false, i !== 0)
    assert.equal(cover.x - bounds.x, 48)
    const title = await box(row.getByRole('heading'))
    assert.equal(title.x - bounds.x, 144)
    assert.equal((await box(text(row, book.authors[0]))).x - title.x - title.width, 16)
    const buy = row.getByRole('link')
    const toggle = row.getByRole('button', { name: / 상세보기$/ })
    await size(buy, 115, 48)
    await size(toggle, 115, 48)
    // AC-TVBUTTON-003. 크기와 색상, 패딩이 병합 후에도 독립적으로 적용된다.
    await css(buy, { backgroundColor: primary, color: white, padding: '0px', fontSize: '16px', lineHeight: '16px' })
    await css(toggle, { backgroundColor: gray, color: muted })
    const heart = button(row, book.title + ' 찜하기')
    await css(heart.locator('path'), { fill: white, fillRule: 'evenodd' })
    await buy.focus()
    await page.keyboard.press('Shift+Tab')
    await css(heart, { outlineColor: primary, outlineWidth: '2px', outlineOffset: '2px' })
    await heart.press('Enter')
    const saved = button(row, book.title + ' 찜 해제')
    await css(saved.locator('path'), { fill: 'rgb(232, 65, 24)', strokeWidth: '2px' })
    for (const expanded of [false, true]) {
      await css(toggle, {
        padding: expanded ? '12px 0px 0px 20px' : '16px 0px 0px 20px',
        lineHeight: expanded ? '22px' : '16px', fontSize: '16px', fontWeight: '500', color: muted,
      })
      // AC-FIG-002 버튼 외곽부터 잰 글자 칸의 시작점. 투명 테두리로 밀리면 실패한다.
      const label = await box(toggle.locator('span'))
      const arrow = await size(toggle.locator('svg'), 14, 8)
      const target = await box(toggle)
      assert.deepEqual([label.x - target.x, label.y - target.y], [20, expanded ? 12 : 16])
      assert.deepEqual([arrow.x - target.x, arrow.y - target.y], [84, expanded ? 21 : 22])
      await css(toggle.locator('path'), { strokeWidth: '1.75px', strokeLinecap: 'round', strokeLinejoin: 'round' })
      await css(toggle.locator('svg'), { rotate: expanded ? '180deg' : 'none' })
      await toggle.click()
      if (!expanded) {
        const panel = await size(row, 960, 344)
        const cover = await coverAndHeart(row, true, i !== 0)
        assert.deepEqual([cover.x - panel.x, cover.y - panel.y], [54, 24])
        // AC-TWAUDIT-003. Figma BookListItemDetail의 내부 좌표와 줄바꿈.
        const purchase = await size(buy, 240, 48)
        assert.deepEqual([purchase.x - panel.x, purchase.y - panel.y], [704, 256])
        const price = await box(text(row, '16,000원'))
        // 가격 행의 위치는 그대로 두고 금액 글자만 1px 위로 맞춘다.
        const original = await box(row.locator('p').filter({ hasText: '원가' }))
        assert.equal(original.y - panel.y, 168)
        assert.deepEqual([price.x - panel.x, price.y - panel.y, price.width], [864, 167, 76])
        await css(text(row, book.contents), { whiteSpace: 'pre-line', lineHeight: '16px', fontSize: '10px' })
        await css(buy, { fontSize: '16px', lineHeight: '24px', padding: '12px 20px 14px', color: white })
        await css(text(row, '원가'), { fontSize: '10px', fontWeight: '500', color: 'rgb(141, 148, 160)' })
        await css(text(row, '16,000원'), { textDecorationLine: book.sale_price > 0 ? 'line-through' : 'none' })
        assert.equal(await text(row, '할인가').count(), Number(book.sale_price > 0))
      }
    }
  }
  await page.getByRole('link', { name: '내가 찜한 책' }).click()
  await page.getByRole('heading', { name: '내가 찜한 책' }).waitFor()
  assert.equal(await rows.count(), 3)
  const first = rows.first()
  const rect = await size(first, 960, 100)
  const count = await box(page.locator('p[aria-live="polite"]'))
  assert.equal(rect.y - count.y - count.height, 36)
  assert.equal(rect.x, count.x)
  await size(first.getByRole('link'), 115, 48)
  await first.getByRole('button', { name: / 상세보기$/ }).click()
  await size(first, 960, 344)
  // AC-TVSTYLE-002/003
  await coverAndHeart(first, true, false)
  await css(text(first, '16,000원'), { textDecorationLine: 'line-through', fontWeight: '350' })
  await first.getByRole('button', { name: / 상세보기$/ }).click()
  const regular = rows.nth(1)
  await regular.getByRole('button', { name: / 상세보기$/ }).click()
  await coverAndHeart(regular, true, true)
  await css(text(regular, '16,000원'), { textDecorationLine: 'none', fontWeight: '700' })
  await css(regular.getByRole('button', { name: / 찜 해제$/ }).locator('path'), { fill: 'rgb(232, 65, 24)' })
  await first.getByRole('button', { name: / 찜 해제$/ }).click()
  assert.equal(await rows.count(), 2)
})

// AC-RESP-001~003, AC-RENDER-003/004. 928px은 뷰포트가 아니라 실제 상세 영역 너비다.
test('검색 결과와 상세 행의 경계 너비에서 본문, 가격, 액션이 겹치지 않는다', async t => {
  const page = await openPage(t, desktop, mockBooks)
  await search(page)
  const row = page.getByRole('article').first()
  const main = page.locator('main')
  const toggle = row.getByRole('button', { name: / 상세보기$/ })
  for (const width of [320, 390, 767, 768, 769, 780, 820, 959, 960, 961, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await header(page, '도서 검색')
    const mobile = width < 768
    const padding = mobile ? '16px' : width < 960 ? '24px' : '0px'
    await css(main, { paddingLeft: padding, paddingRight: padding })
    await size(row.getByRole('link'), mobile ? 76 : 115, mobile ? 40 : 48)
    await size(toggle, mobile ? 92 : 115, mobile ? 40 : 48)
    for (const expanded of [false, true]) {
      assert.equal(await main.evaluate(el => el.scrollWidth <= el.clientWidth), true, String(width))
      const buy = await box(row.getByRole('link'))
      const action = await box(toggle)
      if (expanded) {
        const panel = await box(row)
        const intro = await box(text(row, '책 소개'))
        const price = await box(text(row, '원가'))
        const body = await box(text(row, documents[0].contents))
        assert.ok(price.y + price.height <= buy.y || price.x + price.width <= buy.x)
        assert.ok(action.y + action.height <= price.y)
        if (panel.width < 928) assert.ok(body.y + body.height <= price.y)
        else assert.ok(intro.x + intro.width <= buy.x)
        assert.equal(buy.width, mobile ? panel.width - 32 : 240)
      } else {
        assert.equal(action.x - buy.x - buy.width, mobile ? 6 : 8)
      }
      await toggle.click()
    }
  }
})
// AC-TWTOKEN-001~004
test('본문과 컨트롤이 기본 및 확대 글꼴에서 같은 분기점을 사용한다', async t => {
  const page = await openPage(t, desktop, mockBooks)
  await search(page)
  const row = page.getByRole('article').first()
  const buy = row.getByRole('link')
  const count = page.locator('p[aria-live="polite"]')
  const trigger = button(page, '상세검색')
  const toggle = row.getByRole('button', { name: / 상세보기$/ })
  for (const root of [16, 20]) {
    await page.evaluate(px => { document.documentElement.style.fontSize = px + 'px' }, root)
    for (const width of [320, 767, 768, 769, 959, 960, 961, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      const mobile = width < 768
      const fontSize = mobile ? '14px' : '16px'
      await css(count, { fontSize, lineHeight: mobile ? '20px' : '24px', fontWeight: '500', color: 'rgb(53, 60, 73)' })
      await css(buy, { fontSize, lineHeight: mobile ? '20px' : '16px', fontWeight: '500', color: white, backgroundColor: primary })
      await size(buy, mobile ? 76 : 115, mobile ? 40 : 48)
      await size(trigger, mobile ? 64 : 72, 35)
      for (const control of [trigger, buy, toggle]) {
        const fits = await control.evaluate(el => {
          const range = document.createRange()
          range.selectNodeContents(el.querySelector('span').firstChild)
          const label = range.getBoundingClientRect()
          const rect = el.getBoundingClientRect()
          const icon = el.querySelector('svg')?.getBoundingClientRect()
          return label.left >= rect.left && label.right <= (icon?.left ?? rect.right)
            && label.top >= rect.top && label.bottom <= rect.bottom
        })
        assert.ok(fits, [control, root, width].join(' '))
      }
    }
  }
})

// AC-TWAUDIT-004
test('긴 제목과 저자명이 액션을 가리거나 제목을 밀어내지 않는다', async t => {
  const book = {
    ...documents[0],
    title: '아주긴책이름'.repeat(10),
    authors: ['작가가여럿있는경우'.repeat(6)],
    sale_price: 1_222_000,
  }
  const page = await openPage(t, desktop, p => mockBooks(p, [book]))
  await search(page)
  const row = page.getByRole('article')
  const toggle = row.getByRole('button', { name: / 상세보기$/ })
  for (const width of [320, 767, 768, 769, 959, 960, 961, 1920]) {
    await page.setViewportSize({ width, height: 960 })
    for (const expanded of [false, true]) {
      const title = await box(row.getByRole('heading'))
      const author = await box(text(row, book.authors[0]))
      const article = await box(row)
      assert.ok(title.width > 0 && author.width > 0)
      assert.ok(author.x + author.width <= article.x + article.width)
      const action = await box(toggle)
      const amount = text(row, '1,222,000원')
      const price = await box(amount)
      assert.ok(price.x + price.width <= article.x + article.width)
      if (expanded) {
        const label = await box(text(row, '할인가'))
        assert.ok(label.x + label.width <= price.x)
        // 일곱 자리 금액은 모바일과 데스크톱 모두에서 기본 76px 칸보다 길다.
        assert.ok(price.width > 76, [width, price.width].join(' '))
        assert.ok(await amount.evaluate(el => el.scrollWidth <= el.clientWidth))
      }
      const end = expanded ? action : price
      assert.ok(author.x + author.width <= end.x || author.y + author.height <= end.y)
      if (width < 768) {
        assert.ok(title.y + title.height <= author.y || title.x + title.width <= author.x)
        for (const node of [row.getByRole('heading'), text(row, book.authors[0])]) {
          // Noto Sans KR의 글리프가 행간을 넘어도 잘리지 않고 다음 줄과 분리돼야 한다.
          const visible = await node.evaluate(el => {
            const style = getComputedStyle(el)
            const range = document.createRange()
            range.selectNodeContents(el)
            const ink = range.getBoundingClientRect()
            return el.clientWidth >= el.scrollWidth && style.overflowY === 'visible'
              && ink.bottom <= el.closest('article').getBoundingClientRect().bottom
          })
          assert.ok(visible, [node, width, expanded].join(' '))
        }
      }
      await toggle.press('Enter')
      assert.equal(await toggle.getAttribute('aria-expanded'), String(!expanded))
    }
  }
})

// AC-RESTORE-004
test('찜 화면에서 돌아오면 펼친 책과 실제 스크롤 위치가 복원된다', async (t) => {
  const books = Array.from({ length: 10 }, (_, index) => ({
    ...documents[0], title: '도서 ' + index, isbn: String(9780000000000 + index),
  }))
  const page = await openPage(t, { viewport: { width: 1280, height: 720 } }, p => mockBooks(p, books))
  await search(page)
  const toggle = button(page, '도서 3 상세보기')
  await toggle.click()
  const main = page.getByRole('main')
  await main.evaluate(el => { el.scrollTop = 510 })
  const before = await box(toggle)
  assert.equal(await main.evaluate(el => el.scrollTop), 510)
  await page.getByRole('link', { name: '내가 찜한 책' }).click()
  await page.getByRole('heading', { name: '내가 찜한 책' }).waitFor()
  assert.equal(await main.evaluate(el => el.scrollTop), 0)
  await page.getByRole('link', { name: '도서 검색' }).click()
  await toggle.waitFor()
  await fontsReady(page)
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.equal(await main.evaluate(el => el.scrollTop), 510)
  assert.deepEqual(await box(toggle), before)

  await main.evaluate(el => { el.scrollTop = 0 })
  await page.getByRole('link', { name: '내가 찜한 책' }).click()
  await page.getByRole('heading', { name: '내가 찜한 책' }).waitFor()
  await page.getByRole('link', { name: '도서 검색' }).click()
  await toggle.waitFor()
  assert.equal(await main.evaluate(el => el.scrollTop), 0)
})

// AC-SORDER-001~003
test('응답을 기다리지 않고 연속 검색해도 다음 입력과 기록이 남는다', async (t) => {
  const words = ['봄', '여름', '가을', '겨울']
  const page = await openPage(t, desktop, async p => {
    await mockBooks(p, [documents[0]])
    // 연속 제출을 재현하려고 앞선 요청에는 응답하지 않는다.
    await p.route('**/api/books?*', route => {
      const params = new URL(route.request().url()).searchParams
      if (params.get('query') === words.at(-1)) return route.fallback()
    })
  })
  const input = page.getByLabel('검색어', { exact: true })
  for (const word of words) {
    await input.fill(word)
    await input.press('Enter')
    await page.waitForURL(url => url.searchParams.get('query') === word, { timeout: 5000 })
  }
  await page.getByRole('article').waitFor()
  assert.equal(await input.inputValue(), '겨울')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('cdri-books.search-history')))
  assert.deepEqual(saved, words.toReversed())
  await page.reload()
  await page.getByRole('article').waitFor()
  assert.equal(await input.inputValue(), '겨울')
})
