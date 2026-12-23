import { isFiniteNumber, isRecord, isStringArray } from '@/shared/lib'
import type { Book, BookSearchTarget } from './types'

export function isBookSearchTarget(value: string): value is BookSearchTarget {
  return value === 'title' || value === 'person' || value === 'publisher'
}

export function isBook(value: unknown): value is Book {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    isStringArray(value.authors) &&
    typeof value.publisher === 'string' &&
    isStringArray(value.translators) &&
    typeof value.contents === 'string' &&
    typeof value.url === 'string' &&
    typeof value.isbn === 'string' &&
    typeof value.thumbnail === 'string' &&
    isFiniteNumber(value.price) &&
    (value.salePrice === null || isFiniteNumber(value.salePrice)) &&
    typeof value.datetime === 'string' &&
    typeof value.status === 'string'
  )
}
