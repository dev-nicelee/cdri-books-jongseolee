import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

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

describe('book search page', () => {
  it('AC-SEARCH-007: uses the written placeholder 검색어 입력 on the main search field', () => {
    renderApp('/')
    expect(screen.getByPlaceholderText('검색어 입력')).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('검색어를 입력하세요')).not.toBeInTheDocument()
  })

  it('AC-SEARCH-001: shows at most 10 books after Enter', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 25, pageable_count: 25, is_end: false },
        documents: Array.from({ length: 12 }, (_, index) =>
          createDocument(index + 1),
        ),
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')
    await user.type(
      screen.getByPlaceholderText('검색어 입력'),
      '테스트{Enter}',
    )

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(10)
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/api/books?')
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('size=10')
  })

  it('AC-SEARCH-002: shows the total count from response meta', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 241, pageable_count: 241, is_end: false },
        documents: [createDocument(1)],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')

    expect(await screen.findByText('총 241건')).toBeInTheDocument()
  })

  it('AC-SEARCH-003: does not request when Enter is pressed with only spaces', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')
    await user.type(screen.getByPlaceholderText('검색어 입력'), '   {Enter}')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('AC-SEARCH-004: does not search on Enter while composing', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어 입력')
    await user.type(input, '책')
    fireEvent.compositionStart(input)
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    fireEvent.submit(input.closest('form')!)

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
