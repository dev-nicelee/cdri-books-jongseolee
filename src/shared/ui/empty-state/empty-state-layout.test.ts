import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const iconPngPath = resolve(import.meta.dirname, './icon-book.png')
const iconPng = readFileSync(iconPngPath)

describe('empty state asset', () => {
  // AC-EMPTY-001
  it('ships a double density PNG', () => {
    expect(iconPng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
    expect(iconPng.readUInt32BE(16)).toBe(160)
    expect(iconPng.readUInt32BE(20)).toBe(160)
  })

  // AC-ICON-004
  it('keeps the 80px empty illustration well below the original 700KB export', () => {
    expect(statSync(iconPngPath).size).toBeLessThan(30_000)
  })
})
