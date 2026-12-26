import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_HISTORY_STORAGE_KEY } from '@/features/manage-search-history'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('keyboard and aria', () => {
  async function openDetailSearch() {
    const user = userEvent.setup()
    renderApp('/')
    const open = screen.getByRole('button', { name: '상세검색' })
    await user.click(open)
    const select = screen.getByRole('combobox', { name: '검색 조건' })
    return { user, open, select, input: screen.getByLabelText('상세 검색어') }
  }

  // AC-DETAILFOCUS-001
  it('arrows preview options and Enter commits without losing focus', async () => {
    const { user, select } = await openDetailSearch()
    await user.tab({ shift: true })
    await user.keyboard('{ArrowDown}')
    const author = screen.getByRole('option', { name: '저자명' })
    const publisher = screen.getByRole('option', { name: '출판사' })
    expect(select).toHaveAttribute('aria-activedescendant', author.id)
    await user.keyboard('{ArrowDown}')
    expect(select).toHaveAttribute('aria-activedescendant', publisher.id)
    expect(select).toHaveTextContent('제목')
    expect(select).toHaveFocus()

    await user.keyboard('{ArrowUp}{Enter}')
    expect(select).toHaveTextContent('저자명')
    expect(select).toHaveFocus()
    expect(select).not.toHaveAttribute('aria-activedescendant')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  // AC-DETAILFOCUS-002
  it('clicking an option leaves the input one Tab away', async () => {
    const { user, select, input } = await openDetailSearch()
    await user.click(select)
    await user.click(screen.getByRole('option', { name: '출판사' }))
    expect(select).toHaveTextContent('출판사')
    expect(select).toHaveFocus()
    await user.tab()
    expect(input).toHaveFocus()
  })

  // AC-DETAILFOCUS-003
  it('Escape cancels the menu before closing the dialog', async () => {
    const { user, select, open } = await openDetailSearch()
    await user.tab({ shift: true })
    await user.keyboard('{ArrowUp}')
    expect(select).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(select).toHaveAttribute('aria-expanded', 'false')
    expect(select).toHaveTextContent('제목')
    expect(select).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(open).toHaveFocus()
  })

  // AC-DETAILFOCUS-004
  it('Tab skips options and wraps both ways in the dialog', async () => {
    const { user, select, input } = await openDetailSearch()
    await user.click(select)
    await user.tab()
    expect(input).toHaveFocus()
    expect(select).toHaveAttribute('aria-expanded', 'false')
    await user.tab()
    const submit = screen.getByRole('button', { name: '검색하기' })
    expect(submit).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: '상세 검색 닫기' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(submit).toHaveFocus()
  })

  // AC-A11Y-001 AC-EFF-003
  it('opens the popup, closes it with Escape, and restores focus', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const openButton = screen.getByRole('button', { name: '상세검색' })
    expect(openButton).toHaveAttribute('aria-expanded', 'false')
    expect(openButton).toHaveAttribute('aria-haspopup', 'dialog')

    await user.click(openButton)
    const dialog = screen.getByRole('dialog', { name: '상세 검색' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(openButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByLabelText('상세 검색어')).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: '상세 검색' }),
      ).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: '상세검색' })).toHaveFocus()
  })

  // AC-A11Y-002
  it('keeps search history open while focus moves into the list', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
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

  // AC-A11Y-003
  it('names each accordion toggle with the book title', async () => {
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
