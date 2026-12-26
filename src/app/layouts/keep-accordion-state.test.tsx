import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/book'
import { renderApp } from '@/test/render-app'
import { triggerLoadMore } from '@/test/setup'
import { resetSearchSession } from './search-session'

function createDocument(index: number) {
  return {
    title: index === 1 ? '미움받을 용기' : `테스트 책 ${index}`,
    contents: index === 1 ? '미움받을 용기 소개' : `테스트 책 ${index} 소개`,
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

function favoriteSnapshot(index: number) {
  const document = createDocument(index)
  return {
    id: document.isbn,
    title: document.title,
    authors: document.authors,
    publisher: document.publisher,
    translators: document.translators,
    contents: document.contents,
    url: document.url,
    isbn: document.isbn,
    thumbnail: document.thumbnail,
    price: document.price,
    salePrice: document.sale_price,
    datetime: document.datetime,
    status: document.status,
  }
}

afterEach(() => {
  resetSearchSession()
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('keep accordion state across header menus', () => {
  it('AC-ACC-KEEP-001: search accordion stays open after visiting favorites', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse(1, 1)))
    renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await user.click(screen.getByRole('link', { name: '도서 검색' }))

    expect(await screen.findByText('미움받을 용기 소개')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-ACC-KEEP-002: favorites accordion stays open after visiting search', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([favoriteSnapshot(1)]),
    )
    renderApp('/favorites')

    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '도서 검색' }))
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))

    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-ACC-KEEP-003: search and favorites accordion states stay independent', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse(1, 1)))
    renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜하기' }))
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    expect(screen.queryByText('미움받을 용기 소개')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'false')

    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.queryByText('미움받을 용기 소개')).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '도서 검색' }))
    expect(await screen.findByText('미움받을 용기 소개')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-ACCR-002 같은 검색어를 다시 제출하면 주소가 그대로여도 검색 목록을 접는다', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse(1, 1)))
    const { router } = renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.type(input, '미움{Enter}')
    const location = router.state.location
    const toggle = () => screen.findByRole('button', { name: '미움받을 용기 상세보기' })
    await user.click(await toggle())
    expect(await toggle()).toHaveAttribute('aria-expanded', 'true')
    await user.type(screen.getByLabelText('검색어'), '{Enter}')
    await waitFor(() => expect(router.state.location.key).not.toBe(location.key))
    expect(router.state.location.search).toBe(location.search)
    expect(await toggle()).toHaveAttribute('aria-expanded', 'false')
  })

  it('AC-ACC-KEEP-004: a new search or the logo resets the search accordion', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((input: string) => {
        const query = new URL(input, 'http://localhost').searchParams.get('query')
        if (query === '다른') {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              meta: { total_count: 1, pageable_count: 1, is_end: true },
              documents: [
                {
                  ...createDocument(2),
                  title: '다른 책',
                  contents: '다른 책 소개',
                },
              ],
            }),
          })
        }
        return Promise.resolve(pageResponse(1, 1))
      }),
    )
    renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()

    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.clear(input)
    await user.type(input, '다른{Enter}')
    expect(await screen.findByText('다른 책')).toBeInTheDocument()
    expect(screen.queryByText('다른 책 소개')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '다른 책 상세보기' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    await user.click(screen.getByRole('button', { name: '다른 책 상세보기' }))
    expect(screen.getByText('다른 책 소개')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'CERTICOS BOOKS' }))
    expect(screen.getByPlaceholderText('검색어를 입력하세요')).toHaveValue('')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    expect(screen.queryByText('미움받을 용기 소개')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('AC-ACC-KEEP-005: a reload drops the in-memory accordion state', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse(1, 1)))
    const first = renderApp('/')

    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '미움{Enter}')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()
    first.unmount()

    renderApp('/?query=미움')
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    expect(screen.queryByText('미움받을 용기 소개')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '미움받을 용기 상세보기' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('AC-ACC-KEEP-SCROLL: restores search scroll while an accordion stays open', async () => {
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
    await user.click(screen.getByRole('button', { name: '미움받을 용기 상세보기' }))
    expect(screen.getByText('미움받을 용기 소개')).toBeInTheDocument()

    const main = document.getElementById('main-content')
    const scrollTo = vi.fn()
    if (main) {
      main.scrollTo = scrollTo as typeof main.scrollTo
      Object.defineProperty(main, 'scrollTop', { configurable: true, value: 640 })
    }
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    scrollTo.mockClear()
    await user.click(screen.getByRole('link', { name: '도서 검색' }))

    expect(await screen.findByText('미움받을 용기 소개')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(20)
    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith(0, 640)
    })
  })
})
