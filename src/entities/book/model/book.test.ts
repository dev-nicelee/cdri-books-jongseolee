import { describe, expect, it } from 'vitest'
import { isBook, isBookSearchTarget } from './book'

const book = {
  id: '9788936433598',
  title: '테스트',
  authors: ['저자'],
  publisher: '출판사',
  translators: [],
  contents: '',
  url: 'https://example.com',
  isbn: '9788936433598',
  thumbnail: '',
  price: 10000,
  salePrice: null,
  datetime: '',
  status: '',
}

describe('book guards', () => {
  // AC-BOUND-003
  it('accepts a book only when every field matches', () => {
    expect(isBook(book)).toBe(true)
    expect(isBook({ ...book, salePrice: 9000 })).toBe(true)
    expect(isBook({ id: book.id, title: book.title })).toBe(false)
    expect(isBook({ ...book, authors: '저자' })).toBe(false)
    expect(isBook({ ...book, salePrice: '없음' })).toBe(false)
  })

  it('accepts only the known search targets', () => {
    expect(isBookSearchTarget('title')).toBe(true)
    expect(isBookSearchTarget('person')).toBe(true)
    expect(isBookSearchTarget('publisher')).toBe(true)
    expect(isBookSearchTarget('isbn')).toBe(false)
  })
})
