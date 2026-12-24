import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const layoutTsx = readFileSync(
  resolve(import.meta.dirname, '../layouts/app-layout.tsx'),
  'utf8',
)
const searchPageTsx = readFileSync(
  resolve(import.meta.dirname, '../../pages/book-search/ui/book-search-page.tsx'),
  'utf8',
)
const favoritesPageTsx = readFileSync(
  resolve(import.meta.dirname, '../../pages/favorites/ui/favorites-page.tsx'),
  'utf8',
)
const buttonTsx = readFileSync(
  resolve(import.meta.dirname, '../../shared/ui/button/button.tsx'),
  'utf8',
)
const favoriteTsx = readFileSync(
  resolve(import.meta.dirname, '../../features/toggle-favorite/ui/toggle-favorite.tsx'),
  'utf8',
)

describe('AC-TYPO-003 header and page title styles', () => {
  it('draws the header logo with Title1 and the header menu with Body1', () => {
    expect(layoutTsx).toContain('text-[length:var(--font-title1-size)]')
    expect(layoutTsx).toContain('font-[number:var(--font-title1-weight)]')
    expect(layoutTsx).toContain('leading-[var(--font-title1-line)]')
    expect(layoutTsx).toContain('text-[length:var(--font-body1-size)]')
    expect(layoutTsx).toContain('font-[number:var(--font-body1-weight)]')
    expect(layoutTsx).toContain('leading-[var(--font-body1-line)]')
  })

  it('draws the 도서 검색 page title with Title2', () => {
    expect(searchPageTsx).toContain('text-[length:var(--font-title2-size)]')
    expect(searchPageTsx).toContain('font-[number:var(--font-title2-weight)]')
    expect(searchPageTsx).toContain('leading-[var(--font-title2-line)]')
    expect(searchPageTsx).toContain('text-heading')
    expect(searchPageTsx).toContain('text-left')
  })

  it('draws the 내가 찜한 책 page title with the same Title2 as 도서 검색', () => {
    expect(favoritesPageTsx).toContain('text-[length:var(--font-title2-size)]')
    expect(favoritesPageTsx).toContain('font-[number:var(--font-title2-weight)]')
    expect(favoritesPageTsx).toContain('leading-[var(--font-title2-line)]')
    expect(favoritesPageTsx).toContain('text-heading')
  })

  it('uses Style board Primary for the buy button and Red for a pressed heart', () => {
    expect(buttonTsx).toContain('bg-primary')
    expect(favoriteTsx).toContain('text-red')
  })
})
