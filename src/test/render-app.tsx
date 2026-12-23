import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/app-layout'
import { resetSearchSession } from '@/app/layouts/search-session'
import { BookSearchPage } from '@/pages/book-search'
import { FavoritesPage } from '@/pages/favorites'

export function renderApp(initialPath = '/') {
  resetSearchSession()
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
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
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    ),
  }
}
