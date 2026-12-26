import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_HISTORY_STORAGE_KEY } from '@/features/manage-search-history'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

function bookDocument(title: string) {
  return {
    title,
    contents: `${title} 소개`,
    url: 'https://example.com/book',
    isbn:
      title === '이전 책'
        ? '9788996991301'
        : title === '둘째 책'
          ? '9788996991303'
          : '9788996991302',
    datetime: '',
    authors: ['저자'],
    publisher: '출판사',
    translators: [],
    price: 10000,
    sale_price: -1,
    thumbnail: 'https://example.com/cover.jpg',
    status: '',
  }
}

function jsonResponse(title: string) {
  return {
    ok: true,
    json: async () => ({
      meta: { total_count: 1, pageable_count: 1, is_end: true },
      documents: [bookDocument(title)],
    }),
  }
}

describe('search regressions', () => {
  // AC-CACHE-004
  it('reuses a fresh search result when the same query is opened again', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse('미움받을 용기'))
    vi.stubGlobal('fetch', fetchMock)

    const { router } = renderApp('/?query=용기')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await router.navigate(-1)

    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  // AC-RACE-001
  it('ignores a slower previous search after the query changes', async () => {
    let resolvePrevious: ((value: ReturnType<typeof jsonResponse>) => void) | undefined
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const query = new URL(input, 'http://localhost').searchParams.get('query')
      if (query === '이전검색') {
        return new Promise((resolve) => {
          resolvePrevious = resolve
        })
      }
      return Promise.resolve(jsonResponse('새 책'))
    })
    vi.stubGlobal('fetch', fetchMock)

    const { router } = renderApp('/?query=이전검색')
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled()
    })

    await router.navigate('/?query=새검색')
    expect(await screen.findByText('새 책')).toBeInTheDocument()

    resolvePrevious?.(jsonResponse('이전 책'))
    await waitFor(() => {
      expect(screen.getByText('새 책')).toBeInTheDocument()
    })
    expect(screen.queryByText('이전 책')).not.toBeInTheDocument()
  })

  // AC-ACC-004
  it('keeps more than one accordion open', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 2, pageable_count: 2, is_end: true },
          documents: [bookDocument('첫 책'), bookDocument('둘째 책')],
        }),
      }),
    )

    renderApp('/?query=책')
    await user.click(await screen.findByRole('button', { name: '첫 책 상세보기' }))
    await user.click(screen.getByRole('button', { name: '둘째 책 상세보기' }))

    expect(screen.getByText('첫 책 소개')).toBeInTheDocument()
    expect(screen.getByText('둘째 책 소개')).toBeInTheDocument()
  })

  // AC-HIST-004
  it('moves a repeated search to the front of the history list', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse('검색 결과')))
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '미움받을 용기']),
    )

    renderApp('/')
    await user.type(
      screen.getByPlaceholderText('검색어를 입력하세요'),
      '미움받을 용기{Enter}',
    )
    await screen.findByText('검색 결과')

    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    input.blur()
    await user.click(input)
    const historyButtons = screen
      .getAllByRole('button')
      .filter((button) =>
        ['노르웨이 숲', '미움받을 용기'].includes(button.textContent ?? ''),
      )
    expect(historyButtons.map((button) => button.textContent)).toEqual([
      '미움받을 용기',
      '노르웨이 숲',
    ])
  })

  // AC-CACHE-005
  it('loads result covers lazily', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse('미움받을 용기')))

    renderApp('/?query=용기')
    const cover = await screen.findByRole('img', { name: '미움받을 용기 표지' })
    expect(cover).toHaveAttribute('loading', 'lazy')
  })
})
