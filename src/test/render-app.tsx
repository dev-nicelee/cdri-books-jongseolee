import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/app/layouts/app-layout'
import { resetSearchSession } from '@/app/layouts/search-session'
import { BookSearchPage } from '@/pages/book-search'
import { FavoritesPage } from '@/pages/favorites'

// 제품 라우터는 React.lazy로 페이지를 나눈다. 테스트는 같은 화면을 바로 그려
// 기존 getBy 조회가 lazy 대기 없이 동작하게 페이지를 동기 import한다.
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
