export type BookSearchTarget = 'title' | 'person' | 'publisher'

export type BookSearchSort = 'accuracy' | 'latest'

export type BookSearchParams = {
  query: string
  page?: number
  size?: number
  sort?: BookSearchSort
  target?: BookSearchTarget
}

export type KakaoBookDocument = {
  title: string
  contents: string
  url: string
  isbn: string
  datetime: string
  authors: string[]
  publisher: string
  translators: string[]
  price: number
  sale_price: number
  thumbnail: string
  status: string
}

export type KakaoBookSearchResponse = {
  meta: {
    total_count: number
    pageable_count: number
    is_end: boolean
  }
  documents: KakaoBookDocument[]
}

export type Book = {
  id: string
  title: string
  authors: string[]
  publisher: string
  translators: string[]
  contents: string
  url: string
  isbn: string
  thumbnail: string
  price: number
  salePrice: number | null
  datetime: string
  status: string
}

export type BookSearchResult = {
  books: Book[]
  totalCount: number
  pageableCount: number
  isEnd: boolean
}
