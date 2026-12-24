import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = [
  resolve(import.meta.dirname, '../layouts/app-layout.module.css'),
  resolve(import.meta.dirname, '../../entities/book/ui/book-list-item.module.css'),
  resolve(import.meta.dirname, '../../entities/book/ui/book-detail.module.css'),
  resolve(import.meta.dirname, '../../features/search-books/ui/search-form.module.css'),
  resolve(import.meta.dirname, '../../features/detail-search/ui/detail-search-popup.module.css'),
]

const detailCss = readFileSync(
  resolve(import.meta.dirname, '../../entities/book/ui/book-detail.module.css'),
  'utf8',
)
const searchFormCss = readFileSync(
  resolve(
    import.meta.dirname,
    '../../features/search-books/ui/search-form.module.css',
  ),
  'utf8',
)

describe('AC-RESP-001 mobile layout rules', () => {
  it('keeps a 768px breakpoint in the screens that overflow on a narrow viewport', () => {
    for (const file of files) {
      const css = readFileSync(file, 'utf8')
      expect(css, file).toContain('@media (max-width: 768px)')
    }
  })

  it('AC-MOBILE-001: keeps mobile detail cover positioning inside the 768px query', () => {
    const desktop = detailCss.slice(0, detailCss.indexOf('@media (max-width: 768px)'))
    const mobile = detailCss.slice(detailCss.indexOf('@media (max-width: 768px)'))
    expect(desktop).toMatch(/\.coverWrap\s*\{[^}]*position:\s*absolute/)
    expect(mobile).toMatch(/\.coverWrap\s*\{[^}]*position:\s*relative/)
    expect(desktop).toMatch(/\.buy\s*\{[^}]*width:\s*240px/)
    expect(mobile).toMatch(/\.buy\s*\{[^}]*width:\s*100%/)
  })

  it('AC-MOBILE-003: keeps the desktop search row gap and 상세검색 height', () => {
    const desktop = searchFormCss.slice(
      0,
      searchFormCss.indexOf('@media (max-width: 768px)'),
    )
    const mobile = searchFormCss.slice(
      searchFormCss.indexOf('@media (max-width: 768px)'),
    )
    expect(desktop).toMatch(/\.form\s*\{[^}]*gap:\s*16px/)
    expect(desktop).toMatch(/\.detail\s*\{[^}]*height:\s*50px/)
    expect(mobile).toMatch(/\.form\s*\{[^}]*gap:\s*10px/)
    expect(mobile).toMatch(/\.detail\s*\{[^}]*height:\s*auto/)
  })
})
