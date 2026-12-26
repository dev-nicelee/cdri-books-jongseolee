import { describe, expect, it } from 'vitest'
import { toDetailSearch, toFullSearch } from './exclusive-search'
import { toSearchParams } from './search-params'

describe('exclusive search', () => {
  // AC-EXCL-001
  it('full search drops the previous detail target', () => {
    const detail = toDetailSearch('하루키', 'person')
    const full = toFullSearch('하루키')

    expect(detail).toEqual({ kind: 'detail', query: '하루키', target: 'person' })
    expect(full).toEqual({ kind: 'full', query: '하루키' })
    expect(toSearchParams(full).toString()).toBe('query=%ED%95%98%EB%A3%A8%ED%82%A4')
    expect(toSearchParams(full).has('target')).toBe(false)
  })

  // AC-EXCL-002
  it('a condition cannot keep both a target and a full-search mode', () => {
    const full = toFullSearch('책')
    const detail = toDetailSearch('책', 'title')

    expect(full.kind).toBe('full')
    expect(detail).toEqual({ kind: 'detail', query: '책', target: 'title' })
    expect(Object.keys(full)).toEqual(['kind', 'query'])
  })
})
