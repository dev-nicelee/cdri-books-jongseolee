import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('search empty state', () => {
  // AC-EMPTY-004
  it('shows zero count and the empty illustration before any search', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')

    expect(screen.getByText('도서 검색 결과')).toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 0건')).toBeInTheDocument()
    expect(screen.getByText('검색된 결과가 없습니다.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(document.querySelector('img[alt=""]')).toHaveAttribute(
      'width',
      '80',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  // AC-EMPTY-003
  it('shows the same empty illustration after a search with no books', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 0, pageable_count: 0, is_end: true },
          documents: [],
        }),
      }),
    )

    renderApp('/?query=없는책')

    expect(await screen.findByText('검색된 결과가 없습니다.')).toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 0건')).toBeInTheDocument()
    expect(document.querySelector('img[alt=""]')).toBeInTheDocument()
  })
})
