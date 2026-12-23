export {
  favoriteId,
  FAVORITES_STORAGE_KEY,
  isFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from './model/favorites'
export type { FavoriteBook } from './model/favorites'
export { useFavorites } from './model/use-favorites'
export {
  FAVORITE_PAGE_SIZE,
  favoritePageQueryKey,
  getNextFavoritePage,
  readFavoritePage,
} from './model/favorite-pages'
