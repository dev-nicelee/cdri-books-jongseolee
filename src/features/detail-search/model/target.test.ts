import { describe, expect, it } from 'vitest'
import { toBookSearchTarget } from './target'

describe('detail search target', () => {
  it('AC-DSEARCH-003: maps 저자명 to target person', () => {
    expect(toBookSearchTarget('person')).toBe('person')
    expect(toBookSearchTarget('title')).toBe('title')
    expect(toBookSearchTarget('publisher')).toBe('publisher')
  })
})
