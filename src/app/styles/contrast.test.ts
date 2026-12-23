import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(resolve(import.meta.dirname, './tokens.css'), 'utf8')

function token(name: string) {
  const match = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) {
    throw new Error(`missing ${name}`)
  }
  const value = match[1]
  if (!value) {
    throw new Error(`missing ${name}`)
  }
  return value
}

function lin(channel: number) {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string) {
  const value = hex.slice(1)
  const rgb = [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16))
  const red = rgb[0]
  const green = rgb[1]
  const blue = rgb[2]
  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error(`invalid color ${hex}`)
  }
  return 0.2126 * lin(red) + 0.7152 * lin(green) + 0.0722 * lin(blue)
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe('AC-A11Y-004 body text contrast', () => {
  it('keeps body text, count, button, and favorite colors at WCAG AA', () => {
    const white = token('--color-white')
    const light = token('--color-light-gray')
    const pairs = [
      [token('--color-title'), white],
      [token('--color-text'), white],
      [token('--color-title'), light],
      [token('--color-primary-strong'), white],
      [white, token('--color-primary-strong')],
      [token('--color-red-strong'), white],
    ]

    for (const pair of pairs) {
      const foreground = pair[0]
      const background = pair[1]
      if (!foreground || !background) {
        throw new Error('contrast pair missing')
      }
      expect(contrast(foreground, background), `${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})
