import type { BookSearchTarget } from '@/entities/book'

export type SearchCondition = {
  query: string
  target?: BookSearchTarget
}

const TARGETS = new Set<BookSearchTarget>(['title', 'person', 'publisher'])

export function isBlankQuery(query: string) {
  return query.trim().length === 0
}

export function readSearchCondition(
  params: URLSearchParams,
): SearchCondition | null {
  const query = params.get('query')?.trim() ?? ''

  if (!query) {
    return null
  }

  const target = params.get('target')
  if (target && TARGETS.has(target as BookSearchTarget)) {
    return { query, target: target as BookSearchTarget }
  }

  return { query }
}

export function toSearchParams(condition: SearchCondition) {
  const params = new URLSearchParams()
  params.set('query', condition.query.trim())

  if (condition.target) {
    params.set('target', condition.target)
  }

  return params
}
