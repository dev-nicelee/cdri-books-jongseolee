import { describe, expect, it } from 'vitest'
import {
  isBlankQuery,
  readSearchCondition,
  toSearchParams,
} from './search-params'

describe('search params', () => {
  // AC-SEARCH-003
  it('treats whitespace-only queries as blank', () => {
    expect(isBlankQuery('')).toBe(true)
    expect(isBlankQuery('   ')).toBe(true)
    expect(isBlankQuery('책')).toBe(false)
  })

  it('reads query and optional target from the URL', () => {
    expect(readSearchCondition(new URLSearchParams('query=용기'))).toEqual({
      kind: 'full',
      query: '용기',
    })
    expect(
      readSearchCondition(new URLSearchParams('query=용기&target=person')),
    ).toEqual({
      kind: 'detail',
      query: '용기',
      target: 'person',
    })
    expect(
      readSearchCondition(new URLSearchParams('query=용기&target=isbn')),
    ).toEqual({
      kind: 'full',
      query: '용기',
    })
    expect(readSearchCondition(new URLSearchParams('query=  '))).toBeNull()
  })

  it('writes a full search without target', () => {
    expect(toSearchParams({ kind: 'full', query: ' 용기 ' }).toString()).toBe(
      'query=%EC%9A%A9%EA%B8%B0',
    )
  })

  // AC-BOUND-005
  it('keeps full and detail search as separate conditions', () => {
    expect(toSearchParams({ kind: 'detail', query: '용기', target: 'title' }).toString()).toBe(
      'query=%EC%9A%A9%EA%B8%B0&target=title',
    )
  })
})
