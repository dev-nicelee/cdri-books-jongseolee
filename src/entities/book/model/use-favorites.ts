import { useState } from 'react'
import type { Book } from './types'
import {
  isFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from './favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => readFavorites())

  return {
    favorites,
    isFavorite: (book: Book) => isFavorite(favorites, book),
    toggle: (book: Book) => {
      const next = toggleFavorite(favorites, book)
      setFavorites(next)
      writeFavorites(next)
    },
  }
}
