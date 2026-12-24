import { QueryClient } from '@tanstack/react-query'

export const QUERY_GC_TIME_MS = 5 * 60 * 1000

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
        gcTime: QUERY_GC_TIME_MS,
      },
    },
  })
}
