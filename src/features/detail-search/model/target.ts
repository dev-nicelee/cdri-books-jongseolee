import type { BookSearchTarget } from '@/entities/book'

export const DETAIL_SEARCH_OPTIONS: Array<{
  value: BookSearchTarget
  label: string
}> = [
  { value: 'title', label: '제목' },
  { value: 'person', label: '저자명' },
  { value: 'publisher', label: '출판사' },
]
