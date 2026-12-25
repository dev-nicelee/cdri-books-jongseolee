import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const searchPageTsx = readFileSync(
  resolve(import.meta.dirname, './book-search-page.tsx'),
  'utf8',
)
const favoritesPageTsx = readFileSync(
  resolve(import.meta.dirname, '../../favorites/ui/favorites-page.tsx'),
  'utf8',
)
const layoutTsx = readFileSync(
  resolve(import.meta.dirname, '../../../app/layouts/app-layout.tsx'),
  'utf8',
)

describe('search and favorites page margins', () => {
  it('AC-MARGIN-001: keeps both pages at 100% width inside the 960px mainInner column', () => {
    expect(searchPageTsx).toContain('flex w-full flex-col')
    expect(favoritesPageTsx).toContain('flex w-full flex-col')
    expect(layoutTsx).toContain('w-[min(100%,var(--content-max-width))]')
    expect(searchPageTsx).not.toContain('w-[960px]')
    expect(searchPageTsx).not.toContain('ml-[36px]')
    expect(searchPageTsx).not.toContain('mr-0')
  })

  it('AC-MARGIN-002: uses the same 80px desktop top padding on both pages', () => {
    expect(layoutTsx).toContain('pt-[80px] pb-[48px]')
    expect(searchPageTsx).not.toContain('pt-[32px]')
    expect(favoritesPageTsx).not.toContain('pt-[32px]')
    expect(searchPageTsx).not.toContain('pt-[60px]')
    expect(searchPageTsx).not.toContain('min-[1920px]:')
    expect(favoritesPageTsx).not.toContain('min-[1920px]:')
  })

  it('AC-MARGIN-003: keeps the 36px desktop gap and a compact mobile gap on both pages', () => {
    expect(searchPageTsx).toContain('className="mt-[36px] max-[768px]:mt-2"')
    expect(favoritesPageTsx).toContain('className="mt-[36px] max-[768px]:mt-2"')
    expect(searchPageTsx).toContain('gap-[120px]')
  })

  it('AC-MARGIN-004: centers empty states in the page column without viewport absolute offsets', () => {
    expect(searchPageTsx).toContain('[&>:last-child]:self-center')
    expect(favoritesPageTsx).toContain('flex justify-center')
    expect(searchPageTsx).not.toContain('left-[calc(50vw-80px)]')
    expect(favoritesPageTsx).not.toContain('left-[calc(50vw-80px)]')
    expect(searchPageTsx).not.toContain('left-[910px]')
    expect(favoritesPageTsx).not.toContain('absolute')
  })
})
