import { describe, expect, it } from 'vitest'
import {
  normalizeBook,
  normalizeIsbn,
  normalizeSalePrice,
  normalizeThumbnail,
} from './normalize-book'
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
  // AC-API-002
  it('treats sale_price -1 as no discount price', () => {
    expect(normalizeSalePrice(-1)).toBeNull()
    expect(normalizeSalePrice(0)).toBeNull()
    expect(normalizeSalePrice(13410)).toBe(13410)
    expect(normalizeBook({ ...document, sale_price: -1 }).salePrice).toBeNull()
  })

  // AC-API-003
  it('normalizes a 10-digit and 13-digit isbn into one identifier', () => {
    expect(normalizeIsbn('8936433598 9788936433598')).toBe('9788936433598')
    expect(normalizeBook(document).id).toBe('9788996991342')
  })

  it('keeps an empty thumbnail as an empty string', () => {
    expect(normalizeThumbnail('')).toBe('')
    expect(normalizeBook({ ...document, thumbnail: '  ' }).thumbnail).toBe('')
  })
})
