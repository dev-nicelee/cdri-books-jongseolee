import type { BookSearchTarget } from '@/entities/book'
import type { SearchCondition } from './search-params'

export function toFullSearch(query: string): SearchCondition {
  return { kind: 'full', query: query.trim() }
}

export function toDetailSearch(
  query: string,
  target: BookSearchTarget,
): SearchCondition {
  return { kind: 'detail', query: query.trim(), target }
}

export function isDetailSearch(
  condition: SearchCondition | null,
): condition is Extract<SearchCondition, { kind: 'detail' }> {
  return condition?.kind === 'detail'
}
