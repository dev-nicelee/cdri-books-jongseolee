import { createElement, type ComponentProps } from 'react'
import type { BookListItem } from '@/entities/book'

export const bookListRenderCounts = new Map<string, number>()

export function resetBookListRenderCounts() {
  bookListRenderCounts.clear()
}

export function countBookListItemRender(
  ActualBookListItem: typeof BookListItem,
  props: ComponentProps<typeof BookListItem>,
) {
  const bookId = props.book.id
  bookListRenderCounts.set(bookId, (bookListRenderCounts.get(bookId) ?? 0) + 1)
  return createElement(ActualBookListItem, props)
}
