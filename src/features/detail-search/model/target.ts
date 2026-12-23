import type { BookSearchTarget } from '@/entities/book'

export type DetailSearchField = 'title' | 'person' | 'publisher'

export const DETAIL_SEARCH_OPTIONS: Array<{
  value: DetailSearchField
  label: string
}> = [
  { value: 'title', label: '제목' },
  { value: 'person', label: '저자명' },
  { value: 'publisher', label: '출판사' },
]

export function toBookSearchTarget(field: DetailSearchField): BookSearchTarget {
  return field
}
