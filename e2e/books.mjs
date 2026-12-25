const covers = ['cover.svg', '', 'missing.svg']

export const documents = ['노르웨이의 숲', '직업으로서의 소설가', '여자 없는 남자들'].map((title, index) => ({
  title, contents: '책을 펼치면 새로운 이야기가 시작됩니다. '.repeat(5).trim(),
  authors: ['무라카미 하루키'], translators: [], publisher: '문학',
  url: 'https://example.org/books/' + index, isbn: String(9780000000000 + index),
  price: 16000, sale_price: [13300, -1, 12400][index],
  thumbnail: covers[index] ? 'https://example.org/' + covers[index] : '',
  datetime: '2023-01-01T00:00:00.000+09:00', status: '정상판매',
}))

export async function mockBooks(page, books = documents) {
  await page.route('**/api/books?*', (route) => route.fulfill({ json: {
    meta: { total_count: books.length, pageable_count: books.length, is_end: true },
    documents: books,
  } }))
  await page.route('https://example.org/cover.svg', (route) => route.fulfill({
    contentType: 'image/svg+xml',
    body: `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="280">
      <rect width="210" height="280" fill="#00885c"/>
      <path d="M0 149L95 96 210 148V280H0Z" fill="#bd2b2a"/>
      <text x="20" y="211" fill="white" font-family="sans-serif" font-size="18">노르웨이의 숲</text>
    </svg>`,
  }))
  await page.route('https://example.org/missing.svg', (route) => route.abort())
}
