import { useId, useState, type ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import { BookDetail } from './book-detail'
import { DetailChevron } from './detail-chevron'

type BookListItemProps = {
  book: Book
  favoriteSlot?: ReactNode
  expanded?: boolean
  onToggle?: () => void
}

export function BookListItem({
  book,
  favoriteSlot,
  expanded,
  onToggle,
}: BookListItemProps) {
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(false)
  const isExpanded = expanded ?? uncontrolledExpanded
  const detailId = useId()
  const displayPrice = book.salePrice ?? book.price

  const setExpanded = (next: boolean) => {
    if (expanded === undefined) {
      setUncontrolledExpanded(next)
    }
    onToggle?.()
  }

  return (
    <article className="box-border tablet:no-locl">
      {isExpanded ? (
        <div id={detailId} className="tablet:@container/detail">
          <BookDetail
            book={book}
            favoriteSlot={favoriteSlot}
            detailId={detailId}
            onToggle={() => setExpanded(false)}
          />
        </div>
      ) : (
        <div className="box-border flex h-25 w-full items-center border-b border-divider py-4 pr-4 pl-12 max-tablet:h-auto max-tablet:min-h-25 max-tablet:flex-wrap max-tablet:items-start max-tablet:gap-3 max-tablet:px-0 max-tablet:gap-x-2">
          <div className="contents max-tablet:flex max-tablet:w-full max-tablet:gap-2">
            <div className="relative mr-12 flex-none max-tablet:mr-0">
              <BookCover src={book.thumbnail} alt={`${book.title} 표지`} size="sm" />
              {favoriteSlot ? (
                <div className="absolute top-0 right-0 size-4">
                  {favoriteSlot}
                </div>
              ) : null}
            </div>
            <div className="mr-4 flex min-w-0 flex-1 items-center gap-4 max-tablet:mr-0 max-tablet:flex-wrap max-tablet:items-start max-tablet:gap-y-1">
              <h2 className="m-0 min-w-0 overflow-hidden text-title3 text-ellipsis whitespace-nowrap text-title max-tablet:w-full max-tablet:overflow-visible max-tablet:text-clip max-tablet:whitespace-normal max-tablet:wrap-anywhere">
                {book.title}
              </h2>
              <p className="m-0 flex-none overflow-hidden text-body2 tablet:max-w-3/5 text-ellipsis whitespace-nowrap text-text max-tablet:w-full max-tablet:overflow-visible max-tablet:whitespace-normal max-tablet:wrap-anywhere">
                {book.authors.join(', ')}
              </p>
            </div>
          </div>
          <p className="m-0 mr-14 min-w-19 flex-none text-right text-title3 whitespace-nowrap text-title max-tablet:m-0 max-tablet:min-w-0 max-tablet:flex-auto max-tablet:text-left max-tablet:self-center">
            {formatPrice(displayPrice)}
          </p>
          <div className="flex flex-none gap-2 max-tablet:ml-auto max-tablet:gap-1.5">
            <Button
              href={book.url}
              target="_blank"
              variant="primary"
              size="lg"
              className="w-action p-0 max-tablet:w-19"
            >
              구매하기
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="relative w-action max-tablet:w-23"
              aria-expanded={isExpanded}
              aria-controls={detailId}
              aria-label={`${book.title} 상세보기`}
              onClick={() => setExpanded(true)}
            >
              상세보기
              <DetailChevron expanded={false} />
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
