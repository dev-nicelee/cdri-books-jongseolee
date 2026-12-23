import { describe, expect, it } from 'vitest'
import { isDetailSearchField, toBookSearchTarget } from './target'

describe('detail search target', () => {
  it('AC-DSEARCH-003: maps 저자명 to target person', () => {
    expect(toBookSearchTarget('person')).toBe('person')
    expect(toBookSearchTarget('title')).toBe('title')
    expect(toBookSearchTarget('publisher')).toBe('publisher')
  })

  it('AC-BOUND-004: accepts only the detail search field values', () => {
    expect(isDetailSearchField('title')).toBe(true)
    expect(isDetailSearchField('person')).toBe(true)
    expect(isDetailSearchField('publisher')).toBe(true)
    expect(isDetailSearchField('isbn')).toBe(false)
    expect(isDetailSearchField('')).toBe(false)
  })
})
