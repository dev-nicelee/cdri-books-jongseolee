import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '@/entities/book'
import { renderApp } from '@/test/render-app'

const favorite = {
  id: '9788996991342',
  title: '미움받을 용기',
  authors: ['기시미 이치로'],
  publisher: '인플루엔셜',
  translators: [],
  contents: '소개',
  url: 'https://example.com/book',
  isbn: '9788996991342',
  thumbnail: '',
  price: 14900,
  salePrice: 13410,
  datetime: '',
  status: '',
}

afterEach(() => {
  localStorage.clear()
})

describe('favorites page', () => {
  // AC-FAV-001
  it('shows the empty favorites message and zero count', () => {
    renderApp('/favorites')
    expect(screen.getByText('찜한 책이 없습니다.')).toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 0건')).toBeInTheDocument()
    expect(document.querySelector('img[alt=""]')).toBeInTheDocument()
  })

  // AC-FAV-002
  it('count matches the favorite list length', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([favorite]))
    renderApp('/favorites')
    expect(screen.getByText((_, node) => node?.textContent === '총 1건')).toBeInTheDocument()
    expect(screen.getByText('미움받을 용기')).toBeInTheDocument()
  })

  // AC-FAV-004
  it('removing a favorite updates the list and count', async () => {
    const user = userEvent.setup()
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([favorite]))
    renderApp('/favorites')

    await user.click(screen.getByRole('button', { name: '미움받을 용기 찜 해제' }))
    expect(screen.getByText('찜한 책이 없습니다.')).toBeInTheDocument()
    expect(screen.getByText((_, node) => node?.textContent === '총 0건')).toBeInTheDocument()
  })
})
