import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const headerCss = readFileSync(
  resolve(import.meta.dirname, '../layouts/app-layout.module.css'),
  'utf8',
)
const searchPageCss = readFileSync(
  resolve(import.meta.dirname, '../../pages/book-search/ui/book-search-page.module.css'),
  'utf8',
)
const favoritesPageCss = readFileSync(
  resolve(import.meta.dirname, '../../pages/favorites/ui/favorites-page.module.css'),
  'utf8',
)
const buttonCss = readFileSync(
  resolve(import.meta.dirname, '../../shared/ui/button/button.module.css'),
  'utf8',
)
const favoriteCss = readFileSync(
  resolve(import.meta.dirname, '../../features/toggle-favorite/ui/toggle-favorite.module.css'),
  'utf8',
)

describe('AC-TYPO-003 header and page title styles', () => {
  it('draws the header logo with Title1 and the header menu with Body1', () => {
    expect(headerCss).toContain('font-size: var(--font-title1-size);')
    expect(headerCss).toContain('font-weight: var(--font-title1-weight);')
    expect(headerCss).toContain('line-height: var(--font-title1-line);')
    expect(headerCss).toContain('font-size: var(--font-body1-size);')
    expect(headerCss).toContain('font-weight: var(--font-body1-weight);')
    expect(headerCss).toContain('line-height: var(--font-body1-line);')
  })

  it('draws the 도서 검색 page title with Title2', () => {
    expect(searchPageCss).toContain('font-size: var(--font-title2-size);')
    expect(searchPageCss).toContain('font-weight: var(--font-title2-weight);')
    expect(searchPageCss).toContain('line-height: var(--font-title2-line);')
    expect(searchPageCss).toContain('color: var(--color-heading);')
    expect(searchPageCss).toContain('text-align: left;')
  })

  it('draws the 내가 찜한 책 page title with the same Title2 as 도서 검색', () => {
    expect(favoritesPageCss).toContain('font-size: var(--font-title2-size);')
    expect(favoritesPageCss).toContain('font-weight: var(--font-title2-weight);')
    expect(favoritesPageCss).toContain('line-height: var(--font-title2-line);')
    expect(favoritesPageCss).toContain('color: var(--color-heading);')
  })

  it('uses Style board Primary for the buy button and Red for a pressed heart', () => {
    expect(buttonCss).toContain('background: var(--color-primary);')
    expect(favoriteCss).toContain('color: var(--color-red);')
  })
})
