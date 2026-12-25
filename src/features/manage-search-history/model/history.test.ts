import { describe, expect, it } from 'vitest'
import {
  addSearchHistory,
  readSearchHistory,
  removeSearchHistory,
  SEARCH_HISTORY_STORAGE_KEY,
  writeSearchHistory,
} from './history'

describe('search history', () => {
  it('AC-HIST-001: drops the oldest query when an 8-item history gets a new one', () => {
    const history = ['1', '2', '3', '4', '5', '6', '7', '8']
    expect(addSearchHistory(history, '9')).toEqual([
      '9',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ])
  })

  it('moves a duplicate query to the front without growing the list', () => {
    expect(addSearchHistory(['가', '나', '다'], '나')).toEqual(['나', '가', '다'])
  })

  it('AC-HIST-003: removes only the selected query', () => {
    expect(removeSearchHistory(['가', '나', '다'], '나')).toEqual(['가', '다'])
  })

  it('AC-HIST-002: restores history from localStorage', () => {
    const storage = new Map<string, string>()
    const memoryStorage = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value)
      },
    }

    expect(
      writeSearchHistory(['노르웨이 숲', '무라카미 하루키'], memoryStorage),
    ).toBe(true)
    expect(storage.get(SEARCH_HISTORY_STORAGE_KEY)).toContain('노르웨이 숲')
    expect(readSearchHistory(memoryStorage)).toEqual([
      '노르웨이 숲',
      '무라카미 하루키',
    ])
  })

  it('AC-STORE-003: writeSearchHistory returns false when storage throws QuotaExceededError', () => {
    const storage = {
      setItem: () => {
        throw new DOMException(
          'The quota has been exceeded.',
          'QuotaExceededError',
        )
      },
    }

    expect(() => writeSearchHistory(['노르웨이 숲'], storage)).not.toThrow()
    expect(writeSearchHistory(['노르웨이 숲'], storage)).toBe(false)
  })
})
