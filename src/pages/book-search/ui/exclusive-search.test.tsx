import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '@/test/render-app'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

function stubSearch() {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      meta: { total_count: 1, pageable_count: 1, is_end: true },
      documents: [],
    }),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('exclusive search', () => {
  it('AC-EXCL-001: full search after detail search sends no target', async () => {
    const user = userEvent.setup()
    const fetchMock = stubSearch()
    const { router } = renderApp('/')

    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.selectOptions(screen.getByRole('combobox'), 'person')
    await user.type(
      within(screen.getByRole('dialog', { name: '상세 검색' })).getByPlaceholderText(
        '검색어 입력',
      ),
      '하루키',
    )
    await user.click(screen.getByRole('button', { name: '검색하기' }))

    await waitFor(() => {
      expect(router.state.location.search).toContain('target=person')
    })

    const input = screen.getByPlaceholderText('검색어 입력')
    await user.clear(input)
    await user.type(input, '하루키{Enter}')

    await waitFor(() => {
      expect(router.state.location.search).toBe('?query=%ED%95%98%EB%A3%A8%ED%82%A4')
    })
    const lastUrl = String(fetchMock.mock.calls.at(-1)?.[0])
    expect(lastUrl).not.toContain('target=')
  })

  it('AC-EXCL-003: reload and back keep the search mode aligned with the URL', async () => {
    const user = userEvent.setup()
    stubSearch()
    const first = renderApp('/?query=하루키&target=person')

    expect(first.router.state.location.search).toContain('target=person')
    first.unmount()

    const reloaded = renderApp('/?query=하루키&target=person')
    expect(reloaded.router.state.location.search).toContain('target=person')

    await user.click(screen.getByRole('link', { name: '내가 찜한 책' }))
    await reloaded.router.navigate(-1)
    expect(reloaded.router.state.location.search).toContain('target=person')
    expect(reloaded.router.state.location.search).toContain('query=')
  })
})
