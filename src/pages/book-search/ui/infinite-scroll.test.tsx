import { screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'
import { triggerLoadMore } from '@/test/setup'

function createDocument(index: number) {
  return {
    title: `테스트 책 ${index}`,
    contents: '소개',
    url: `https://example.com/book/${index}`,
    isbn: `97889969913${String(index).padStart(2, '0')}`,
    datetime: '2014-11-17T00:00:00.000+09:00',
    authors: ['저자'],
    publisher: '출판사',
    translators: [],
    price: 10000,
    sale_price: 9000,
    thumbnail: '',
    status: '정상판매',
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('infinite scroll', () => {
  it('AC-PAGE-002: loads the next 10 search results when the list end is reached', async () => {
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
      const start = (page - 1) * 10
      return Promise.resolve({
        ok: true,
        json: async () => ({
          meta: {
            total_count: 25,
            pageable_count: 25,
            is_end: page >= 3,
          },
          documents: Array.from({ length: page === 3 ? 5 : 10 }, (_, index) =>
            createDocument(start + index + 1),
          ),
        }),
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.queryByText('테스트 책 11')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /더 보기|더보기/ })).not.toBeInTheDocument()

    triggerLoadMore()
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('page=2')
  })

  it('AC-PAGE-004: does not request the same next page twice while it is loading', async () => {
    let resolveSecond: ((value: unknown) => void) | undefined
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
      if (page === 1) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            meta: { total_count: 20, pageable_count: 20, is_end: false },
            documents: Array.from({ length: 10 }, (_, index) =>
              createDocument(index + 1),
            ),
          }),
        })
      }

      return new Promise((resolve) => {
        resolveSecond = resolve
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()

    triggerLoadMore()
    triggerLoadMore()
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    resolveSecond?.({
      ok: true,
      json: async () => ({
        meta: { total_count: 20, pageable_count: 20, is_end: true },
        documents: Array.from({ length: 10 }, (_, index) =>
          createDocument(index + 11),
        ),
      }),
    })
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('AC-PAGE-003: does not request another page after is_end', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 10, pageable_count: 10, is_end: true },
        documents: Array.from({ length: 10 }, (_, index) =>
          createDocument(index + 1),
        ),
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    triggerLoadMore()
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })
})
