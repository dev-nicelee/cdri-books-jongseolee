import { act, screen, waitFor } from '@testing-library/react'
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
  const mainInput = () => screen.getByLabelText('검색어')

  it.each([
    ['AC-QUERYINPUT-001', '', '제목', 'title'],
    ['AC-QUERYINPUT-002', '&target=title', '제목', 'title'],
    ['AC-QUERYINPUT-002', '&target=title', '저자명', 'person'],
  ])('%s: submitting 봄%s as %s replaces the main draft', async (_, initial, field, target) => {
    const user = userEvent.setup()
    stubSearch()
    const { router } = renderApp('/?query=봄' + initial)

    await user.clear(mainInput())
    await user.type(mainInput(), '겨울')
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    if (field !== '제목') {
      await user.click(screen.getByRole('combobox', { name: '검색 조건' }))
      await user.click(screen.getByRole('option', { name: field }))
    }
    await user.type(screen.getByLabelText('상세 검색어'), '봄{Enter}')

    await waitFor(() => expect(mainInput()).toHaveValue('봄'))
    const params = new URLSearchParams(router.state.location.search)
    expect(params.get('query')).toBe('봄')
    expect(params.get('target')).toBe(target)
  })

  it('AC-QUERYINPUT-003: history and browser navigation restore the committed query', async () => {
    const user = userEvent.setup()
    stubSearch()
    const { router } = renderApp('/')
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.type(screen.getByLabelText('상세 검색어'), '봄{Enter}')
    await user.clear(mainInput())
    await user.type(mainInput(), '겨울')
    await user.click(screen.getByRole('button', { name: '봄' }))
    expect(router.state.location.search).not.toContain('target=')
    expect(mainInput()).toHaveValue('봄')

    await user.type(mainInput(), '날')
    await act(() => router.navigate(-1))
    expect(router.state.location.search).toContain('target=title')
    expect(mainInput()).toHaveValue('봄')
    await user.type(mainInput(), '꽃')
    await act(() => router.navigate(1))
    expect(router.state.location.search).not.toContain('target=')
    expect(mainInput()).toHaveValue('봄')
  })

  it('AC-QUERYINPUT-004: cancelling detail search keeps the draft and results', async () => {
    const user = userEvent.setup()
    const fetchMock = stubSearch()
    const { router } = renderApp('/?query=봄')
    const location = router.state.location
    await user.clear(mainInput())
    await user.type(mainInput(), '겨울')
    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mainInput()).toHaveValue('겨울')
    expect(router.state.location).toEqual(location)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('AC-EXCL-001 AC-SM-004 AC-SMFLOW-003: full search after detail search sends no target', async () => {
    const user = userEvent.setup()
    const fetchMock = stubSearch()
    const { router } = renderApp('/')

    await user.click(screen.getByRole('button', { name: '상세검색' }))
    await user.click(screen.getByRole('combobox', { name: '검색 조건' }))
    await user.click(screen.getByRole('option', { name: '저자명' }))
    await user.type(screen.getByLabelText('상세 검색어'), '하루키')
    await user.click(screen.getByRole('button', { name: '검색하기' }))

    await waitFor(() => {
      expect(router.state.location.search).toContain('target=person')
    })

    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain('target=person')

    const input = screen.getByPlaceholderText('검색어를 입력하세요')
    await user.clear(input)
    await user.type(input, '하루키{Enter}')

    await waitFor(() => {
      expect(router.state.location.search).toBe('?query=%ED%95%98%EB%A3%A8%ED%82%A4')
    })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    const lastUrl = String(fetchMock.mock.calls.at(-1)?.[0])
    expect(lastUrl).not.toContain('target=')
  })

  it('AC-EXCL-003 AC-SMFLOW-004: reload and back keep the search mode aligned with the URL', async () => {
    const user = userEvent.setup()
    const fetchMock = stubSearch()
    const first = renderApp('/?query=하루키&target=person')

    expect(first.router.state.location.search).toContain('target=person')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('target=person')
    first.unmount()

    const reloaded = renderApp('/?query=하루키&target=person')
    expect(reloaded.router.state.location.search).toContain('target=person')

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('target=person')
    await user.type(mainInput(), '{Enter}')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(reloaded.router.state.location.search).not.toContain('target=')
    await act(() => reloaded.router.navigate(-1))
    expect(mainInput()).toHaveValue('하루키')
    expect(reloaded.router.state.location.search).toContain('target=person')
    expect(reloaded.router.state.location.search).toContain('query=')
  })
})
