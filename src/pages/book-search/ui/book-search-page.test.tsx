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
  // AC-SEARCH-001
  it.each(['Enter', 'click'])('shows at most 10 books after %s', async (action) => {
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
    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '테스트')
    if (action === 'Enter') {
      await user.keyboard('{Enter}')
    } else {
      await user.click(screen.getByRole('button', { name: '검색' }))
    }

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(10)
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/api/books?')
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('size=10')
  })

  // AC-SEARCH-002
  it('shows the total count from response meta', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 241, pageable_count: 241, is_end: false },
        documents: [createDocument(1)],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=테스트')

    expect(await screen.findByText((_, node) => node?.textContent === '총 241건')).toBeInTheDocument()
  })

  // AC-SEARCH-003
  it('ignores whitespace on Enter and click', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')
    await user.type(screen.getByPlaceholderText('검색어를 입력하세요'), '   {Enter}')
    await user.click(screen.getByRole('button', { name: '검색' }))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  // AC-SEARCH-004
  it('does not search on Enter while composing', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.type(input, '책')
    fireEvent.compositionStart(input)
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    fireEvent.submit(input.closest('form')!)

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
