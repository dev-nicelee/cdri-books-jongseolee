import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/app-layout'
import { BookSearchPage } from '@/pages/book-search'
import { FavoritesPage } from '@/pages/favorites'

export function renderApp(initialPath = '/') {
  const router = createMemoryRouter(
    [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <BookSearchPage /> },
          { path: '/favorites', element: <FavoritesPage /> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  )

  return {
    router,
    ...render(<RouterProvider router={router} />),
  }
}
