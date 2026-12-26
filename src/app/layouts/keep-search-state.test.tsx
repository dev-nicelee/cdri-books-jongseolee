import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'
import { triggerLoadMore } from '@/test/setup'

function createDocument(index: number) {
  return {
    title: index === 1 ? '미움받을 용기' : `테스트 책 ${index}`,
    contents: '소개',
    url: `https://example.com/book/${index}`,
    isbn: `97889969913${String(index).padStart(2, '0')}`,
    datetime: '2014-11-17T00:00:00.000+09:00',
    authors: ['기시미 이치로'],
    publisher: '인플루엔셜',
    translators: [],
    price: 14900,
    sale_price: 13410,
    thumbnail: '',
    status: '정상판매',
  }
}

function pageResponse(page: number, total: number) {
  const start = (page - 1) * 10
  const count = Math.min(10, Math.max(total - start, 0))

  return {
    ok: true,
    json: async () => ({
      meta: {
        total_count: total,
        pageable_count: total,
        is_end: start + count >= total,
      },
      documents: Array.from({ length: count }, (_, index) =>
        createDocument(start + index + 1),
      ),
    }),
  }
}

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('keep search state across header menus', () => {
  // AC-SEARCH-KEEP-001
  it('header 도서 검색 restores the last full search after favorites', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(pageResponse(1, 1)),
    )
    const { router } = renderApp('/')

    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.type(input, '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜하기' }))
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    expect(router.state.location.pathname).toBe('/favorites')

    await user.click(screen.getByRole('link', { name: '도서 검색' }))
    expect(router.state.location.pathname).toBe('/')
    expect(new URLSearchParams(router.state.location.search).get('query')).toBe(
      '미움',
    )
    expect(screen.getByPlaceholderText('검색어를 입력하세요')).toHaveValue('미움')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
  })

  // AC-SEARCH-KEEP-002
  it('header 도서 검색 restores the last detail search condition', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue(pageResponse(1, 1))
    vi.stubGlobal('fetch', fetchMock)
    const { router } = renderApp('/?query=하루키&target=person')

    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await user.click(screen.getByRole('link', { name: '도서 검색' }))

    expect(router.state.location.search).toContain('query=하루키')
    expect(router.state.location.search).toContain('target=person')
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain('target=person')
  })

  // AC-SEARCH-KEEP-003
  it('the logo still opens the initial search screen', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(pageResponse(1, 1)),
    )
    const { router } = renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await user.click(screen.getByRole('link', { name: 'CERTICOS BOOKS' }))

    expect(router.state.location.pathname).toBe('/')
    expect(router.state.location.search).toBe('')
    expect(screen.getByPlaceholderText('검색어를 입력하세요')).toHaveValue('')
    expect(screen.getByText('검색된 결과가 없습니다.')).toBeInTheDocument()
  })

  // AC-SEARCH-KEEP-004
  it('restores the previous search scroll after returning from favorites', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: string) => {
        const page = Number(new URL(input, 'http://localhost').searchParams.get('page'))
        return Promise.resolve(pageResponse(page, 25))
      }),
    )
    renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    triggerLoadMore()
    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)

    const main = document.getElementById('main-content')
    const scrollTo = vi.fn()
    if (main) {
      main.scrollTo = scrollTo as typeof main.scrollTo
      Object.defineProperty(main, 'scrollTop', { configurable: true, value: 640 })
    }
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    scrollTo.mockClear()
    await user.click(screen.getByRole('link', { name: '도서 검색' }))

    expect(await screen.findByText('테스트 책 11')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith(0, 640)
    })
  })

  it('맨 위로 스크롤한 직후 찜 목록을 왕복하면 0으로 복원한다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse(1, 10)))
    renderApp('/?query=미움')
    await screen.findByText('미움받을 용기')

    const main = screen.getByRole('main')
    const scroll = vi.fn()
    main.scrollTo = scroll
    fireEvent.scroll(main, { target: { scrollTop: 510 } })
    fireEvent.scroll(main, { target: { scrollTop: 0 } })
    fireEvent.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await screen.findByRole('heading', { name: '내가 찜한 책' })
    scroll.mockClear()
    fireEvent.click(screen.getByRole('link', { name: '도서 검색' }))
    await screen.findByText('미움받을 용기')
    expect(scroll).toHaveBeenCalledExactlyOnceWith(0, 0)
  })

  // AC-SCROLL-STATE-002 AC-RESTORE-001
  it('응답이 늦으면 로딩 후 한 번만 복원한다', async () => {
    const user = userEvent.setup()
    let complete = () => {}
    const delayed = new Promise((resolve) => {
      complete = () => resolve(pageResponse(1, 10))
    })
    const fetch = vi.fn().mockResolvedValueOnce(pageResponse(1, 10)).mockReturnValueOnce(delayed)
    vi.stubGlobal('fetch', fetch)
    const { queryClient } = renderApp('/?query=미움')
    await screen.findByText('미움받을 용기')

    const main = screen.getByRole('main')
    const scroll = vi.fn()
    main.scrollTo = scroll
    main.scrollTop = 480
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    queryClient.removeQueries()
    scroll.mockClear()
    await user.click(screen.getByRole('link', { name: '도서 검색' }))
    expect(screen.getByText('검색 결과를 불러오는 중이에요')).toBeInTheDocument()
    expect(scroll).not.toHaveBeenCalled()

    complete()
    await screen.findByText('미움받을 용기')
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(scroll).toHaveBeenCalledExactlyOnceWith(0, 480)
  })

  // AC-SEARCH-KEEP-005
  it('a reload keeps the URL search and drops the in-memory menu restore', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(pageResponse(1, 1)),
    )
    const first = renderApp('/')
    await user.type(
      screen.getByPlaceholderText('검색어를 입력하세요'),
      '미움{Enter}',
    )
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    first.unmount()

    const reloaded = renderApp('/?query=미움')
    expect(
      new URLSearchParams(reloaded.router.state.location.search).get('query'),
    ).toBe('미움')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    reloaded.unmount()

    const freshMenu = renderApp('/favorites')
    await user.click(screen.getByRole('link', { name: '도서 검색' }))
    expect(freshMenu.router.state.location.pathname).toBe('/')
    expect(freshMenu.router.state.location.search).toBe('')
  })
})
