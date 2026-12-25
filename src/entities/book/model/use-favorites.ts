import { useCallback, useRef, useState } from 'react'
import type { Book } from './types'
import {
  isFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from './favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => readFavorites())
  const favoritesRef = useRef(favorites)

  const toggle = useCallback((book: Book) => {
    const next = toggleFavorite(favoritesRef.current, book)
    if (!writeFavorites(next)) {
      return
    }

    favoritesRef.current = next
    setFavorites(next)
  }, [])

  return {
    favorites,
    isFavorite: (book: Book) => isFavorite(favorites, book),
    toggle,
  }
}
