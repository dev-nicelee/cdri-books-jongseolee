import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(
  resolve(import.meta.dirname, '../../../app/styles/tokens.css'),
  'utf8',
)
const pageTsx = readFileSync(
  resolve(import.meta.dirname, './favorites-page.tsx'),
  'utf8',
)
const resultCountTsx = readFileSync(
  resolve(
    import.meta.dirname,
    '../../../shared/ui/result-count/result-count.tsx',
  ),
  'utf8',
)
const rowTsx = readFileSync(
  resolve(import.meta.dirname, '../../../entities/book/ui/book-list-item.tsx'),
  'utf8',
)

describe('favorites page Figma layout', () => {
  it('AC-FAVUI-001: uses heading color #1A1E27 for the favorites title', () => {
    expect(tokens).toContain('--color-heading: #1a1e27;')
    expect(pageTsx).toContain('text-heading')
    expect(pageTsx).toContain('내가 찜한 책')
    expect(pageTsx).not.toContain('useEffect')
  })

  it('AC-FAVUI-002: shows 찜한 책 총 N건 16px below the Title2 title line', () => {
    expect(pageTsx).toContain('찜한 책')
    expect(pageTsx).toContain(
      '<ResultCount label="찜한 책" count={favorites.favorites.length} />',
    )
    expect(resultCountTsx).toContain(
      '총 <span className="text-primary">{count}</span>건',
    )
    expect(pageTsx).not.toContain('권')
    expect(pageTsx).toContain('mb-[var(--space-16)]')
    expect(pageTsx).toContain('text-[length:var(--font-title2-size)]')
    expect(pageTsx).toContain('font-[number:var(--font-title2-weight)]')
    expect(pageTsx).toContain('leading-[var(--font-title2-line)]')
    expect(tokens).toContain('--space-16: 16px;')
    expect(tokens).toContain('--font-title2-size: 22px;')
    expect(tokens).toContain('--font-title2-line: 24px;')
    expect(resultCountTsx).toContain('leading-[var(--font-body-regular-line)]')
  })

  it('AC-COUNT-001: separates the favorites label and count by 16px and colors only the number Primary', () => {
    expect(tokens).toContain('--space-16: 16px;')
    expect(tokens).toContain('--color-primary: #4880ee;')
    expect(resultCountTsx).toContain('gap-[var(--space-16)]')
    expect(resultCountTsx).toContain('text-primary')
  })

  it('AC-FAVUI-003: keeps list rows at left 480 with 100px divider spacing', () => {
    expect(pageTsx).toContain('mt-[36px]')
    expect(rowTsx).toContain('h-[100px]')
    expect(rowTsx).toContain('border-b border-divider')
    expect(rowTsx).toContain('<article className="box-border">')
  })
})
