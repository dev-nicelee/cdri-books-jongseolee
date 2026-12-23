import { describe, expect, it } from 'vitest'
import {
  isBlankQuery,
  readSearchCondition,
  toSearchParams,
} from './search-params'

describe('search params', () => {
  it('AC-SEARCH-003: treats whitespace-only queries as blank', () => {
    expect(isBlankQuery('')).toBe(true)
    expect(isBlankQuery('   ')).toBe(true)
    expect(isBlankQuery('책')).toBe(false)
  })

  it('reads query and optional target from the URL', () => {
    expect(readSearchCondition(new URLSearchParams('query=용기'))).toEqual({
      query: '용기',
    })
    expect(
      readSearchCondition(new URLSearchParams('query=용기&target=person')),
    ).toEqual({
      query: '용기',
      target: 'person',
    })
    expect(readSearchCondition(new URLSearchParams('query=  '))).toBeNull()
  })

  it('writes a full search without target', () => {
    expect(toSearchParams({ query: ' 용기 ' }).toString()).toBe(
      'query=%EC%9A%A9%EA%B8%B0',
    )
  })
})
