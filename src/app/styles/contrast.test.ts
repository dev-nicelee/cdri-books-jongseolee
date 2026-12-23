import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(resolve(import.meta.dirname, './tokens.css'), 'utf8')

function token(name: string) {
  const match = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) {
    throw new Error(`missing ${name}`)
  }
  return match[1]
}

function lin(channel: number) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string) {
  const value = hex.slice(1)
  const rgb = [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16))
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe('AC-A11Y-004 body text contrast', () => {
  it('keeps body text and count colors at WCAG AA', () => {
    const white = token('--color-white')
    const light = token('--color-light-gray')
    const pairs = [
      [token('--color-title'), white],
      [token('--color-text'), white],
      [token('--color-title'), light],
      [token('--color-heading'), white],
    ]

    for (const [foreground, background] of pairs) {
      expect(contrast(foreground, background), `${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('uses the Figma primary color for primary buttons', () => {
    expect(token('--color-primary')).toBe('#4880ee')
  })
})
