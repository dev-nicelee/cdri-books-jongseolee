import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SEARCH_HISTORY_STORAGE_KEY } from '@/features/manage-search-history'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('search history', () => {
  it('AC-HIST-002: shows saved history after the page is opened again', async () => {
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

  it('AC-HIST-003: removes only the clicked history item', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      SEARCH_HISTORY_STORAGE_KEY,
      JSON.stringify(['노르웨이 숲', '무라카미 하루키']),
    )

    renderApp('/')
    await user.click(screen.getByPlaceholderText('검색어를 입력하세요'))
    await user.click(screen.getByRole('button', { name: '노르웨이 숲 검색 기록 삭제' }))

    expect(screen.queryByRole('button', { name: '노르웨이 숲' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '무라카미 하루키' })).toBeInTheDocument()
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
})
