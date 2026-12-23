import { describe, expect, it } from 'vitest'
import { normalizeBook, normalizeIsbn, normalizeSalePrice } from './normalize-book'
import type { KakaoBookDocument } from '../model/types'

const document: KakaoBookDocument = {
  title: '미움받을 용기',
  contents: '소개',
  url: 'https://search.daum.net/search?w=bookpage&bookId=1',
  isbn: '8996991341 9788996991342',
  datetime: '2014-11-17T00:00:00.000+09:00',
  authors: ['기시미 이치로', '고가 후미타케'],
  publisher: '인플루엔셜',
  translators: ['전경아'],
  price: 14900,
  sale_price: 13410,
  thumbnail: 'https://example.com/cover.jpg',
  status: '정상판매',
}

describe('book normalization', () => {
  it('AC-BOOK-001: prefers ISBN-13 and treats missing sale price as null', () => {
    expect(normalizeIsbn('8996991341 9788996991342')).toBe('9788996991342')
    expect(normalizeSalePrice(-1)).toBeNull()
    expect(normalizeSalePrice(0)).toBeNull()
    expect(normalizeSalePrice(13410)).toBe(13410)
  })

  it('maps a Kakao document to a Book snapshot', () => {
    expect(normalizeBook(document)).toMatchObject({
      id: '9788996991342',
      title: '미움받을 용기',
      salePrice: 13410,
      isbn: '9788996991342',
    })
  })
})
