import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { openPage } from './browser.mjs'
import sharp from 'sharp'

const width = 360
const height = 160
const raw = { width, height, channels: 3 }

// Figma 3004:808, 744:156. 좌상단 그림자 여백은 두 원본 모두 (20, 16).
// 화면에서 유사한 위치를 찾아 이동시키면 팝업 자체의 이동을 검출할 수 없다.
async function compare(page, origin, state, output) {
  const design = sharp(`e2e/fixtures/detail-search-popup/figma-${state}.png`)
  const reference = await design
    .extract({ left: 20, top: 16, width, height })
    .flatten({ background: 'white' })
    .raw()
    .toBuffer()
  const screenshot = await page.screenshot({
    clip: {
      x: Math.round(origin.x + 354),
      y: Math.round(origin.y + 111),
      width,
      height,
    },
    caret: 'hide',
  })
  const actual = await sharp(screenshot).removeAlpha().raw().toBuffer()
  assert.equal(actual.length, reference.length)
  const overlay = Buffer.alloc(actual.length)
  const difference = Buffer.alloc(actual.length)
  let changed = 0
  let above16 = 0
  for (let i = 0; i < actual.length; i += 3) {
    let max = 0
    for (let j = i; j < i + 3; j++) {
      overlay[j] = Math.round((reference[j] + actual[j]) / 2)
      difference[j] = Math.abs(reference[j] - actual[j])
      max = Math.max(max, difference[j])
    }
    if (max > 0) changed++
    if (max > 16) above16++
  }
  const tiles = [reference, actual, overlay, difference].map((input, index) => ({
    input,
    raw,
    left: (index % 2) * (width + 12),
    top: Math.floor(index / 2) * (height + 12),
  }))
  await sharp({
    create: {
      ...raw,
      width: width * 2 + 12,
      height: height * 2 + 12,
      background: '#dfe3e9',
    },
  }).composite(tiles).png().toFile(join(output, state + '.png'))
  console.log(state, { pixels: width * height, changed, above16 })

  // 글꼴과 곡선의 안티앨리어싱은 환경에 따라 다르지만 단색 영역은 같아야 한다.
  for (const [x, y] of [[180, 10], [50, 71], [140, 71], [50, 110], [250, 110]]) {
    const offset = (y * width + x) * 3
    assert.deepEqual(
      actual.subarray(offset, offset + 3),
      reference.subarray(offset, offset + 3),
      `${state} (${x}, ${y}) 색상 불일치`,
    )
  }
}

async function checkBox(locator, origin, expected) {
  const { x, y, width, height } = await locator.boundingBox()
  assert.deepEqual(
    [x - origin.x, y - origin.y, width, height],
    expected,
    locator.toString(),
  )
}

// AC-POPPIXEL-001/002/003
test('상세검색 원본 좌표, 1배율 비교, 좁은 화면', async (t) => {
  const page = await openPage(t, { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('상세검색').click()
  const popup = page.getByRole('dialog')
  const condition = popup.getByRole('combobox')
  const list = popup.getByRole('listbox')
  const submit = button('검색하기')
  // AC-DPOP-001/002/003, AC-DPIN-001~007, AC-DPOS-001, AC-AUTO-002
  assert.equal(await popup.getByPlaceholder('검색어 입력').getAttribute('autocomplete'), 'off')
  assert.equal(await popup.locator('form').getAttribute('autocomplete'), 'off')
  const panelStyle = await popup.evaluate((el) => {
    const { backgroundColor, borderRadius, boxShadow } = getComputedStyle(el)
    return [backgroundColor, borderRadius, boxShadow.replaceAll('rgba(0, 0, 0, 0) 0px 0px 0px 0px, ', '')]
  })
  assert.deepEqual(panelStyle, ['rgb(255, 255, 255)', '8px', 'rgba(151, 151, 151, 0.15) 0px 4px 14px 6px'])
  // AC-TVBUTTON-003
  assert.deepEqual(await submit.evaluate(el => {
    const { fontSize, fontWeight, lineHeight, padding, color, backgroundColor } = getComputedStyle(el)
    return [fontSize, fontWeight, lineHeight, padding, color, backgroundColor]
  }), ['14px', '500', '22px', '5px 10px', 'rgb(255, 255, 255)', 'rgb(72, 128, 238)'])
  const output = await mkdtemp(join(tmpdir(), 'cdri-popup-'))
  console.log('비교 이미지', output)
  for (const state of ['closed', 'open']) {
    if (state === 'open') await condition.click()
    await page.mouse.move(0, 0)
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready
      return (await document.fonts.load('500 14px "Noto Sans KR"', '검색어 입력')).length
    })
    assert.ok(loaded, 'Noto Sans KR 웹 글꼴을 불러오지 못했습니다.')
    const origin = await page.locator('h1').boundingBox()
    const panel = await popup.boundingBox()
    await checkBox(popup, origin, [354, 111, width, height])
    await checkBox(button('상세 검색 닫기'), panel, [332, 8, 20, 20])
    await checkBox(condition, panel, [24, 36, 100, 36])
    await checkBox(condition.locator('svg'), panel, [100, 44, 20, 20])
    await checkBox(popup.getByRole('textbox'), panel, [128, 36, 208, 36])
    await checkBox(submit, panel, [24, 88, 312, 36])
    await checkBox(submit.locator('span'), panel, [154, 95, 52, 22])
    if (state === 'open') {
      await checkBox(list, panel, [24, 78, 100, 60])
      for (const i of [0, 1]) await checkBox(list.getByRole('option').nth(i), panel, [24, 78 + 30 * i, 100, 30])
    }
    await compare(page, origin, state, output)
  }
  await condition.press('ArrowDown')
  assert.equal(await condition.evaluate(el => getComputedStyle(el).outlineOffset), '-2px')
  await page.setViewportSize({ width: 768, height: 800 })
  await checkBox(popup, await page.locator('h1').boundingBox(), [354, 111, width, height])
  for (const width of [767, 375, 320]) {
    await page.setViewportSize({ width, height: 800 })
    await popup.getByRole('group', { name: '검색 조건' }).waitFor()
    await popup.evaluate((dialog) =>
      Promise.all(dialog.getAnimations().map((animation) => animation.finished)),
    )
    const panel = await popup.boundingBox()
    assert.equal(panel.x, 0)
    assert.equal(panel.width, width)
    assert.equal(panel.y + panel.height, 800)
    assert.equal(await popup.getByRole('radio').count(), 3)
    assert.equal(await list.count(), 0)
    const text = await popup.getByRole('textbox').boundingBox()
    assert.ok(text.y + text.height <= (await submit.boundingBox()).y)
  }
})
