import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('search states', () => {
  // AC-STATE-001
  it('shows the empty result message when there are no books', async () => {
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
  })

  it('검색 전에는 빈 화면을 표시하고 요청 중에는 로딩 문구를 표시한다', () => {
    const idle = renderApp('/')
    expect(screen.getByText('검색된 결과가 없습니다.')).toBeInTheDocument()
    idle.unmount()

    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    )
    renderApp('/?query=대기')
    expect(screen.getByText('검색 결과를 불러오는 중이에요')).toBeInTheDocument()
  })

  // AC-STATE-002
  it('retries the search after a failed request', async () => {
    const user = userEvent.setup()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          meta: { total_count: 1, pageable_count: 1, is_end: true },
          documents: [
            {
              title: '미움받을 용기',
              contents: '소개',
              url: 'https://example.com/book',
              isbn: '9788996991342',
              datetime: '',
              authors: ['저자'],
              publisher: '출판사',
              translators: [],
              price: 10000,
              sale_price: -1,
              thumbnail: '',
              status: '',
            },
          ],
        }),
      })
    vi.stubGlobal('fetch', fetchMock)

    renderApp('/?query=용기')
    expect(await screen.findByText('검색에 실패했어요')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '다시 시도' }))
    expect(await screen.findByText('미움받을 용기')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  // AC-BOUND-002
  it('shows the existing error screen when the search response is invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 1 },
          documents: [{ title: '미움받을 용기' }],
        }),
      }),
    )

    renderApp('/?query=용기')
    expect(await screen.findByText('검색에 실패했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
  })

  // AC-STATE-003
  it('shows a fallback image when the cover fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 1, pageable_count: 1, is_end: true },
          documents: [
            {
              title: '미움받을 용기',
              contents: '소개',
              url: 'https://example.com/book',
              isbn: '9788996991342',
              datetime: '',
              authors: ['저자'],
              publisher: '출판사',
              translators: [],
              price: 10000,
              sale_price: -1,
              thumbnail: 'https://example.com/missing.jpg',
              status: '',
            },
          ],
        }),
      }),
    )

    renderApp('/?query=용기')
    const cover = await screen.findByRole('img', { name: '미움받을 용기 표지' })
    fireEvent.error(cover)
    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: '미움받을 용기 표지 대체 이미지' }),
      ).toBeInTheDocument()
    })
  })
})
