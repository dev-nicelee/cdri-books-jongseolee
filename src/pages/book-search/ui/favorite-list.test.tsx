import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('favorite list sync', () => {
  // AC-WISH-002
  it('a book favorited in search appears on the favorites page', async () => {
    const user = userEvent.setup()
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
              thumbnail: '',
              status: '',
            },
          ],
        }),
      }),
    )

    renderApp('/?query=용기')
    await user.click(await screen.findByRole('button', { name: '미움받을 용기 찜하기' }))
    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))

    expect(screen.getByText('미움받을 용기')).toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 1건')).toBeInTheDocument()
  })
})
