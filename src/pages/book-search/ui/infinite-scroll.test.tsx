import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

function pageResponse(page: number, total: number, prefix = '') {
  const start = (page - 1) * 10
  const remaining = Math.max(total - start, 0)
  const count = Math.min(10, remaining)
  const lastPage = start + count >= total

  return {
    ok: true,
    json: async () => ({
      meta: {
        total_count: total,
        pageable_count: total,
        is_end: lastPage,
      },
      documents: Array.from({ length: count }, (_, index) => {
        const book = createDocument(start + index + 1)
        return { ...book, title: prefix + book.title }
      }),
    }),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('search infinite scroll', () => {
  it.each([
    { ac: 'AC-REOBSERVE-001', refreshFails: false, nextFails: false },
    { ac: 'AC-REOBSERVE-002', refreshFails: true, nextFails: false },
    { ac: 'AC-REOBSERVE-003', refreshFails: true, nextFails: true },
  ])(
    '$ac: observes the list end again when a refresh settles before React renders',
    async ({ refreshFails, nextFails }) => {
      const first = pageResponse(1, 20)
      const second = pageResponse(2, 20)
      const unavailable = { ok: false, status: 503 }
      const fetchMock = vi
        .fn<(url: string) => Promise<typeof first | typeof unavailable>>()
        .mockResolvedValueOnce(first)
        .mockResolvedValueOnce(refreshFails ? unavailable : first)
        .mockResolvedValueOnce(nextFails ? unavailable : second)
        .mockResolvedValueOnce(second)
      vi.stubGlobal('fetch', fetchMock)

      const { queryClient } = renderApp('/?query=테스트')
      const previous = await screen.findByTestId('load-more-sentinel')

      // React가 갱신 상태를 그리기 전에 하단에 진입해 첫 추가 요청이 갱신과 겹치게 한다.
      const refresh = queryClient.refetchQueries()
      triggerLoadMore()
      await refresh
      expect(fetchMock).toHaveBeenCalledTimes(2)
      await waitFor(() => {
        expect(screen.getByTestId('load-more-sentinel')).not.toBe(previous)
      })
      expect(screen.getAllByRole('article')).toHaveLength(10)

      // 새로 관찰한 요소가 여전히 화면 안에 있을 때 브라우저가 보내는 최초 알림.
      triggerLoadMore()
      if (nextFails) {
        const retry = await screen.findByRole('button', { name: '다시 시도' })
        expect(screen.getAllByRole('article')).toHaveLength(10)
        triggerLoadMore()
        expect(fetchMock).toHaveBeenCalledTimes(3)
        await userEvent.setup().click(retry)
      }

      expect(await screen.findByText('테스트 책 20')).toBeInTheDocument()
      expect(screen.getAllByRole('article')).toHaveLength(20)
      triggerLoadMore()
      const pages = fetchMock.mock.calls.map(([url]) =>
        new URL(url, 'http://localhost').searchParams.get('page'),
      )
      expect(pages).toEqual(nextFails ? ['1', '1', '2', '2'] : ['1', '1', '2'])
    },
  )

  it.each([10, 20])(
    'AC-REFETCH-001 AC-REFETCH-002 AC-REFETCH-003: resumes at the visible list end after refreshing to %i results',
    async (total) => {
      const user = userEvent.setup()
      let finishRefresh: (() => void) | undefined
      const refresh = new Promise<ReturnType<typeof pageResponse>>((resolve) => {
        finishRefresh = () => resolve(pageResponse(1, total, '갱신된 '))
      })
      const fetchMock = vi
        .fn<(url: string) => Promise<ReturnType<typeof pageResponse>>>()
        .mockResolvedValueOnce(pageResponse(1, 20))
        .mockReturnValueOnce(refresh)
        .mockResolvedValueOnce(pageResponse(2, total))
      vi.stubGlobal('fetch', fetchMock)

      const { queryClient } = renderApp('/?query=테스트')
      expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
      await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
      await queryClient.invalidateQueries()
      await user.click(screen.getByRole('link', { name: '도서 검색' }))
      expect(screen.getByText('테스트 책 1')).toBeInTheDocument()
      triggerLoadMore()
      expect(fetchMock).toHaveBeenCalledTimes(2)

      finishRefresh?.()
      expect(await screen.findByText('갱신된 테스트 책 1')).toBeInTheDocument()
      // 다시 관찰할 때도 목록 끝이 화면 안에 있으면 브라우저가 교차를 알린다.
      triggerLoadMore()
      triggerLoadMore()
      if (total === 20) {
        expect(await screen.findByText('테스트 책 20')).toBeInTheDocument()
      }
      expect(screen.getAllByRole('article')).toHaveLength(total)
      const pages = fetchMock.mock.calls.map(([url]) =>
        new URL(url, 'http://localhost').searchParams.get('page'),
      )
      expect(pages).toEqual(total === 20 ? ['1', '1', '2'] : ['1', '1'])
    },
  )

  it('AC-PAGE-002: shows the first 10 results and appends the next 10 at the list end', async () => {
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
      return Promise.resolve(pageResponse(page, 25))
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.queryByText('테스트 책 11')).not.toBeInTheDocument()

    triggerLoadMore()
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('page=2')
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('size=10')
  })

  it('AC-PAGE-003: does not request another page after is_end', async () => {
    const fetchMock = vi.fn().mockResolvedValue(pageResponse(1, 10))
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    triggerLoadMore()
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })

  it('AC-PAGE-004: does not request the same next page twice while it is loading', async () => {
    let resolveSecond: ((value: unknown) => void) | undefined
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
      if (page === 1) {
        return Promise.resolve(pageResponse(1, 20))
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
    expect(screen.getByText('검색 결과를 더 불러오는 중이에요')).toBeInTheDocument()

    resolveSecond?.(pageResponse(2, 20))
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('AC-PAGE-006: does not render pagination dots, a more button, or page numbers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(pageResponse(1, 25)),
    )

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /더 보기|더보기/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: /페이지/ })).not.toBeInTheDocument()
    expect(screen.queryByText('⋮')).not.toBeInTheDocument()
    expect(document.body.textContent).not.toContain('페이지 당 10개')
  })

  it('AC-PAGE-007: starts again from the first 10 results when the search condition changes', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const url = new URL(input, 'http://localhost')
      const query = url.searchParams.get('query')
      const page = Number(url.searchParams.get('page'))
      const start = (page - 1) * 10
      const prefix = query === '두번째' ? '다른 책' : '테스트 책'
      return Promise.resolve({
        ok: true,
        json: async () => ({
          meta: { total_count: 25, pageable_count: 25, is_end: page >= 3 },
          documents: Array.from({ length: 10 }, (_, index) => ({
            ...createDocument(start + index + 1),
            title: `${prefix} ${start + index + 1}`,
            isbn: `${query}-${start + index + 1}`,
          })),
        }),
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    triggerLoadMore()
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)

    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.clear(input)
    await user.type(input, '두번째{Enter}')

    expect(await screen.findByText('다른 책 1')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.queryByText('다른 책 11')).not.toBeInTheDocument()
    expect(screen.queryByText('테스트 책 1')).not.toBeInTheDocument()
  })

  it('AC-REFETCH-003: retries the next page after a load-more failure', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockImplementation((input: string) => {
      const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
      if (page === 1) {
        return Promise.resolve(pageResponse(1, 20))
      }
      if (fetchMock.mock.calls.filter((call) => String(call[0]).includes('page=2')).length === 1) {
        return Promise.resolve({
          ok: false,
          status: 500,
          json: async () => ({}),
        })
      }
      return Promise.resolve(pageResponse(2, 20))
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')
    expect(await screen.findByText('테스트 책 1')).toBeInTheDocument()
    triggerLoadMore()
    expect(await screen.findByText('검색 결과를 더 불러오지 못했어요')).toBeInTheDocument()
    expect(screen.getByText('테스트 책 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[2]?.[0]).toContain('page=2')
  })
})
