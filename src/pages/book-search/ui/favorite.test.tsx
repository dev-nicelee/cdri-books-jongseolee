import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/book'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('favorite toggle', () => {
  it('AC-WISH-001: toggles a red heart on and off', async () => {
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
              isbn: '8996991341 9788996991342',
              datetime: '2014-11-17T00:00:00.000+09:00',
              authors: ['기시미 이치로'],
              publisher: '인플루엔셜',
              translators: [],
              price: 14900,
              sale_price: 13410,
              thumbnail: '',
              status: '정상판매',
            },
          ],
        }),
      }),
    )

    renderApp('/?query=용기')
    const heart = await screen.findByRole('button', { name: '미움받을 용기 찜하기' })
    expect(heart.querySelector('svg path')?.getAttribute('d')).toContain(
      'M16.5 3c-1.74 0-3.41.81-4.5 2.09',
    )
    await user.click(heart)
    expect(
      screen.getByRole('button', { name: '미움받을 용기 찜 해제' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen
        .getByRole('button', { name: '미움받을 용기 찜 해제' })
        .querySelector('svg path')
        ?.getAttribute('d'),
    ).toContain('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5')

    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜 해제' }))
    expect(
      screen.getByRole('button', { name: '미움받을 용기 찜하기' }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('AC-WISH-003: keeps favorites after the page is opened again', async () => {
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

    const first = renderApp('/?query=용기')
    await user.click(await screen.findByRole('button', { name: '미움받을 용기 찜하기' }))
    expect(localStorage.getItem(FAVORITES_STORAGE_KEY)).toContain('미움받을 용기')
    first.unmount()

    renderApp('/?query=용기')
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: '미움받을 용기 찜 해제' }),
      ).toBeInTheDocument()
    })
  })
})
