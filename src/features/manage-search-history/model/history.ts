export const SEARCH_HISTORY_LIMIT = 8
export const SEARCH_HISTORY_STORAGE_KEY = 'cdri-books.search-history'

export function addSearchHistory(history: string[], query: string) {
  const nextQuery = query.trim()

  if (!nextQuery) {
    return history
  }

  return [nextQuery, ...history.filter((item) => item !== nextQuery)].slice(
    0,
    SEARCH_HISTORY_LIMIT,
  )
}

export function removeSearchHistory(history: string[], query: string) {
  return history.filter((item) => item !== query)
}

export function readSearchHistory(storage?: Pick<Storage, 'getItem'>) {
  try {
    const raw = (storage ?? localStorage).getItem(SEARCH_HISTORY_STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, SEARCH_HISTORY_LIMIT)
  } catch {
    return []
  }
}

export function writeSearchHistory(
  history: string[],
  storage?: Pick<Storage, 'setItem'>,
): boolean {
  try {
    const target = storage ?? localStorage
    target.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(history))
    return true
  } catch {
    return false
  }
}
