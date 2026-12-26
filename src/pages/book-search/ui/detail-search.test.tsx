import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('detail search', () => {
  // AC-DSEARCH-001
  it('opens the popup under the detail search button', async () => {
    const user = userEvent.setup()
    renderApp('/')

    expect(screen.queryByRole('dialog', { name: '상세 검색' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    expect(screen.getByRole('dialog', { name: '상세 검색' })).toBeInTheDocument()
  })

  // AC-DSEARCH-002
  it('lets the user choose title, author, or publisher', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByRole('button', { name: '상세검색' }))

    const select = screen.getByRole('combobox', { name: '검색 조건' })
    expect(select).toHaveTextContent('제목')
    await user.click(select)
    expect(screen.getByRole('option', { name: '저자명' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '출판사' })).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: '저자명' }))
    expect(select).toHaveTextContent('저자명')
    await user.click(select)
    expect(screen.getByRole('option', { name: '제목' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '출판사' })).toBeInTheDocument()
  })

  // AC-DSEARCH-003
  it('sends target=person when searching by author', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 0, pageable_count: 0, is_end: true },
        documents: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const { router } = renderApp('/')
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.click(screen.getByRole('combobox', { name: '검색 조건' }))
    await user.click(screen.getByRole('option', { name: '저자명' }))
    await user.type(screen.getByLabelText('상세 검색어'), '하루키')
    await user.click(screen.getByRole('button', { name: '검색하기' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled()
    })
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('target=person')
    expect(router.state.location.search).toContain('target=person')
    expect(router.state.location.search).toContain('query=')
  })

  // AC-DSEARCH-004
  it('closes the popup after 검색하기', async () => {
    const user = userEvent.setup()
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

    renderApp('/')
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.type(screen.getByLabelText('상세 검색어'), '용기')
    await user.click(screen.getByRole('button', { name: '검색하기' }))

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: '상세 검색' }),
      ).not.toBeInTheDocument()
    })
  })

  // AC-AUTO-002
  it('keeps autocomplete="off" on the detail search input', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByRole('button', { name: '상세검색' }))

    const input = screen.getByLabelText('상세 검색어')
    expect(input).toHaveAttribute('autocomplete', 'off')
    expect(input.closest('form')).toHaveAttribute('autocomplete', 'off')
  })
})
