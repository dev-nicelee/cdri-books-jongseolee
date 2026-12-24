import { createBrowserRouter } from 'react-router-dom'
import { LazyBookSearchPage, LazyFavoritesPage } from '@/app/lazy-pages'
import { AppLayout } from '@/app/layouts/app-layout'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <LazyBookSearchPage /> },
      { path: '/favorites', element: <LazyFavoritesPage /> },
    ],
  },
])
