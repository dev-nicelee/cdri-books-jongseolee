import { useState } from 'react'
import {
  isFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
  type FavoriteBook,
} from './favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => readFavorites())

  return {
    favorites,
    isFavorite: (book: FavoriteBook) => isFavorite(favorites, book),
    toggle: (book: FavoriteBook) => {
      const next = toggleFavorite(favorites, book)
      setFavorites(next)
      writeFavorites(next)
    },
  }
}
