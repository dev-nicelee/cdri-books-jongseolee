import type { BookSearchTarget } from '@/entities/book'
import type { SearchCondition } from './search-params'

export function toFullSearch(query: string): SearchCondition {
  return { query: query.trim() }
}

export function toDetailSearch(
  query: string,
  target: BookSearchTarget,
): SearchCondition {
  return { query: query.trim(), target }
}

export function isDetailSearch(condition: SearchCondition | null) {
  return Boolean(condition?.target)
}
