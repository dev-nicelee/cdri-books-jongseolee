import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_HISTORY_STORAGE_KEY } from '@/features/manage-search-history'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('keyboard and aria', () => {
  it('AC-A11Y-001: moves focus into the detail search dialog and closes it with Escape', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const openButton = screen.getByRole('button', { name: '상세검색' })
    expect(openButton).toHaveAttribute('aria-expanded', 'false')
    expect(openButton).toHaveAttribute('aria-haspopup', 'dialog')

    await user.click(openButton)
    const dialog = screen.getByRole('dialog', { name: '상세 검색' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(openButton).toHaveAttribute('aria-expanded', 'true')
    expect(within(dialog).getByPlaceholderText('검색어 입력')).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: '상세 검색' }),
      ).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: '상세검색' })).toHaveFocus()
  })

  it('AC-A11Y-002: keeps search history open while focus moves into the list', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어 입력')
    await user.click(input)
    expect(screen.getByRole('list', { name: '검색 기록' })).toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: '노르웨이 숲' })).toHaveFocus()
    expect(screen.getByRole('list', { name: '검색 기록' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(
        screen.queryByRole('list', { name: '검색 기록' }),
      ).not.toBeInTheDocument()
    })
    expect(input).toHaveFocus()
  })

  it('AC-A11Y-003: names each accordion toggle with the book title', async () => {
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
    const toggle = await screen.findByRole('button', {
      name: '미움받을 용기 상세보기',
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: '본문으로 건너뛰기' })).toHaveAttribute(
      'href',
      '#main-content',
    )
  })
})
