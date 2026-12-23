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

describe('AC-RESP-001 mobile layout rules', () => {
  it('keeps a 768px breakpoint in the screens that overflow on a narrow viewport', () => {
    for (const file of files) {
      const css = readFileSync(file, 'utf8')
      expect(css, file).toContain('@media (max-width: 768px)')
    }
  })
})
