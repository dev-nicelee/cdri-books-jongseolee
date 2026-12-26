import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { BookCover } from './book-cover'

// AC-TVSTYLE-001/002
it.each(['sm', 'lg'] as const)('%s 표지 실패 후 URL이 바뀌면 다시 시도한다', size => {
  const props = { size, alt: '책 표지' }
  const { rerender } = render(<BookCover {...props} src="/broken.png" />)
  fireEvent.error(screen.getByRole('img', { name: props.alt }))
  expect(screen.getByRole('img', { name: '책 표지 대체 이미지' })).toBeInTheDocument()
  rerender(<BookCover {...props} src="/new.png" />)
  const image = screen.getByRole('img', { name: props.alt })
  expect(image).toHaveAttribute('width', size === 'sm' ? '48' : '210')
  expect(image).toHaveAttribute('height', size === 'sm' ? '68' : '280')
  rerender(<BookCover {...props} src="" />)
  expect(screen.getByRole('img', { name: '책 표지 대체 이미지' })).toBeInTheDocument()
  // @ts-expect-error 표지 크기는 필수
  void <BookCover src="" alt="" />
  // @ts-expect-error 정의에 없는 크기
  void <BookCover size="md" src="" alt="" />
})
