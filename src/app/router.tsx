import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/app-layout'
import { BookSearchPage } from '@/pages/book-search'
import { FavoritesPage } from '@/pages/favorites'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <BookSearchPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
    ],
  },
])
