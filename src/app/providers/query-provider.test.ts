import { describe, expect, it } from 'vitest'
import { createQueryClient, QUERY_GC_TIME_MS } from './query-client'

describe('query client defaults', () => {
  // AC-PERF-CACHE-001
  it('keeps unused queries for 5 minutes and does not refetch on window focus', () => {
    const client = createQueryClient()
    const queries = client.getDefaultOptions().queries

    expect(QUERY_GC_TIME_MS).toBe(5 * 60 * 1000)
    expect(queries?.gcTime).toBe(QUERY_GC_TIME_MS)
    expect(queries?.refetchOnWindowFocus).toBe(false)
    expect(queries?.retry).toBe(false)
  })
})
