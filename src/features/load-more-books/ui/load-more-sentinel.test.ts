import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const sentinelTsx = readFileSync(
  resolve(import.meta.dirname, './load-more-sentinel.tsx'),
  'utf8',
)

describe('load more sentinel', () => {
  it('observes the list end with a callback ref and does not use useEffect', () => {
    expect(sentinelTsx).toContain('IntersectionObserver')
    expect(sentinelTsx).toContain('useCallback')
    expect(sentinelTsx).not.toMatch(/\buseEffect\b/)
  })
})
