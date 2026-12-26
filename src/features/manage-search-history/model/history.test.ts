import { describe, expect, it } from 'vitest'
import {
  searchHistoryReducer,
  readSearchHistory,
  SEARCH_HISTORY_STORAGE_KEY,
  writeSearchHistory,
} from './history'

describe('search history', () => {
  // AC-HIST-001 AC-HRED-001
  it('drops the oldest query when an 8-item history gets a new one', () => {
    const history = ['1', '2', '3', '4', '5', '6', '7', '8']
    expect(searchHistoryReducer(history, { type: 'RECORD', query: '9' })).toEqual([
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
    expect(searchHistoryReducer(['가', '나', '다'], { type: 'RECORD', query: '나' })).toEqual(['나', '가', '다'])
  })

  // AC-HIST-003
  it('removes only the selected query', () => {
    expect(searchHistoryReducer(['가', '나', '다'], { type: 'REMOVE', query: '나' })).toEqual(['가', '다'])
  })

  // AC-HRED-004
  it('추가와 삭제를 이어서 처리해도 원래 목록을 변경하지 않는다', () => {
    const initial = ['봄', '여름']
    const recorded = searchHistoryReducer(initial, { type: 'RECORD', query: ' 여름 ' })
    const next = searchHistoryReducer(recorded, { type: 'REMOVE', query: '봄' })
    expect(initial).toEqual(['봄', '여름'])
    expect(recorded).toEqual(['여름', '봄'])
    expect(next).toEqual(['여름'])
    expect(searchHistoryReducer(next, { type: 'RECORD', query: ' ' })).toBe(next)
  })

  // AC-HIST-002
  it('restores history from localStorage', () => {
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

  // AC-STORE-003
  it('writeSearchHistory returns false when storage throws QuotaExceededError', () => {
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
