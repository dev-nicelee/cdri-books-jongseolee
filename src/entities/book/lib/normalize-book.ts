import type { Book, KakaoBookDocument } from '../model/types'

export function normalizeIsbn(isbn: string) {
  const parts = isbn
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  return parts.find((part) => part.length === 13) ?? parts[0] ?? ''
}

export function normalizeSalePrice(salePrice: number) {
  return salePrice > 0 ? salePrice : null
}

export function normalizeThumbnail(thumbnail: string) {
  return thumbnail.trim()
}

export function normalizeBook(document: KakaoBookDocument): Book {
  const isbn = normalizeIsbn(document.isbn)

  return {
    id: isbn || document.url || document.title,
    title: document.title,
    authors: document.authors,
    publisher: document.publisher,
    translators: document.translators,
    contents: document.contents,
    url: document.url,
    isbn,
    thumbnail: normalizeThumbnail(document.thumbnail),
    price: document.price,
    salePrice: normalizeSalePrice(document.sale_price),
    datetime: document.datetime,
    status: document.status,
  }
}
