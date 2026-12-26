import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_HISTORY_STORAGE_KEY } from '@/features/manage-search-history'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('search history', () => {
  // AC-HIST-002
  it('shows saved history after the page is opened again', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    const first = renderApp('/')
    await user.click(screen.getByPlaceholderText('검색어를 입력하세요'))
    expect(screen.getByRole('button', { name: '노르웨이 숲' })).toBeInTheDocument()
    first.unmount()

    renderApp('/')
    await user.click(screen.getByPlaceholderText('검색어를 입력하세요'))
    expect(screen.getByRole('button', { name: '무라카미 하루키' })).toBeInTheDocument()
  })

  // AC-HIST-003 AC-HRED-002
  it('removes only the clicked history item', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    renderApp('/')
    await user.click(screen.getByPlaceholderText('검색어를 입력하세요'))
    await user.click(screen.getByRole('button', { name: '노르웨이 숲 검색 기록 삭제' }))

    expect(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY)).toBe(JSON.stringify(['무라카미 하루키']))
    expect(screen.queryByRole('button', { name: '노르웨이 숲' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '무라카미 하루키' })).toBeInTheDocument()
  })

  // AC-FOCUS-004
  it('marks pointer focus when the closed search box is clicked', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.click(input)

    expect(input).toHaveFocus()
    expect(screen.queryByRole('list', { name: '검색 기록' })).not.toBeInTheDocument()

    await user.keyboard('{ArrowLeft}')
    expect(input).toHaveFocus()
  })

  // AC-FOCUS-001
  it('marks pointer focus when history is opened with the mouse', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.click(input)

    expect(input).toHaveFocus()
    expect(screen.getByRole('list', { name: '검색 기록' })).toBeInTheDocument()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: '노르웨이 숲' })).toHaveFocus()
  })

  // AC-AUTO-001
  it('keeps autocomplete="off" on the main search input so native suggestions stay hidden', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲']),
    )

    renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    expect(input).toHaveAttribute('autocomplete', 'off')
    expect(input.closest('form')).toHaveAttribute('autocomplete', 'off')

    await user.click(input)
    expect(screen.getByRole('list', { name: '검색 기록' })).toBeInTheDocument()
  })

  it('searches immediately when a history item is clicked', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 1, pageable_count: 1, is_end: true },
        documents: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲']),
    )

    const { router } = renderApp('/')
    await user.click(screen.getByPlaceholderText('검색어를 입력하세요'))
    await user.click(screen.getByRole('button', { name: '노르웨이 숲' }))

    expect(router.state.location.search).toContain('query=')
    expect(fetchMock).toHaveBeenCalled()
  })

  // AC-STORE-004 AC-HRED-003
  it('still searches when saving history throws QuotaExceededError', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 0, pageable_count: 0, is_end: true },
        documents: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException(
        'The quota has been exceeded.',
        'QuotaExceededError',
      )
    })

    const { router } = renderApp('/')
    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.type(input, '노르웨이 숲{Enter}')

    expect(router.state.location.search).toContain('query=')
    expect(fetchMock).toHaveBeenCalled()
    await user.click(screen.getByLabelText('검색어'))
    await user.click(screen.getByRole('button', { name: '노르웨이 숲 검색 기록 삭제' }))
    expect(screen.queryByRole('list', { name: '검색 기록' })).not.toBeInTheDocument()
    expect(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY)).toBeNull()
  })
})
