import { isBookSearchTarget, type BookSearchTarget } from '@/entities/book'

export type SearchCondition =
  | { kind: 'full'; query: string }
  | { kind: 'detail'; query: string; target: BookSearchTarget }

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
  if (target && isBookSearchTarget(target)) {
    return { kind: 'detail', query, target }
  }

  return { kind: 'full', query }
}

export function toSearchParams(condition: SearchCondition) {
  const params = new URLSearchParams()
  params.set('query', condition.query.trim())

  switch (condition.kind) {
    case 'full':
      return params
    case 'detail':
      params.set('target', condition.target)
      return params
    default: {
      const exhaustive: never = condition
      return exhaustive
    }
  }
}
