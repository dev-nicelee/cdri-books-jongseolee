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
    <article className="box-border">
      {isExpanded ? (
        <div id={detailId} className="min-[768px]:@container/detail">
          <BookDetail
            book={book}
            favoriteSlot={favoriteSlot}
            detailId={detailId}
            onToggle={() => setExpanded(false)}
          />
        </div>
      ) : (
        <div className="box-border flex h-[100px] w-full items-center border-b border-divider py-[16px] pr-[16px] pl-[48px] max-[768px]:h-auto max-[768px]:min-h-[100px] max-[768px]:flex-wrap max-[768px]:items-start max-[768px]:gap-[var(--space-12)] max-[768px]:px-0 max-[768px]:py-4 max-[768px]:gap-x-2">
          <div className="relative mr-[48px] h-[68px] w-[48px] flex-none max-[768px]:mr-0">
            <BookCover src={book.thumbnail} alt={`${book.title} 표지`} size="sm" />
            {favoriteSlot ? (
              <div className="absolute top-0 left-[66.67%] h-[16px] w-[16px]">
                {favoriteSlot}
              </div>
            ) : null}
          </div>
          <div className="mr-[var(--space-16)] flex min-w-0 flex-1 items-center gap-[var(--space-16)] max-[768px]:mr-0 max-[768px]:flex-[1_1_calc(100%-56px)] max-[768px]:flex-wrap max-[768px]:items-start max-[768px]:gap-y-[var(--space-4)]">
            <h2 className="m-0 min-w-0 overflow-hidden text-[length:var(--font-title3-size)] font-[number:var(--font-title3-weight)] leading-[var(--font-title3-line)] text-ellipsis whitespace-nowrap text-title max-[768px]:flex-[1_1_100%] max-[768px]:overflow-visible max-[768px]:text-clip max-[768px]:whitespace-normal max-[768px]:wrap-anywhere">
              {book.title}
            </h2>
            <p className="m-0 flex-none overflow-hidden text-[length:var(--font-body2-size)] font-[number:var(--font-body2-weight)] leading-[var(--font-body2-line)] text-ellipsis whitespace-nowrap text-text max-[768px]:flex-[1_1_100%] max-[768px]:whitespace-normal max-[768px]:wrap-anywhere">
              {book.authors.join(', ')}
            </p>
          </div>
          <p className="m-0 mr-[56px] min-w-[76px] flex-none text-right text-[length:var(--font-title3-size)] font-[number:var(--font-title3-weight)] leading-[var(--font-title3-line)] whitespace-nowrap text-title max-[768px]:m-0 max-[768px]:min-w-0 max-[768px]:flex-[1_1_auto] max-[768px]:text-left max-[768px]:self-center">
            {formatPrice(displayPrice)}
          </p>
          <div className="flex flex-none gap-[var(--space-8)] max-[768px]:ml-auto max-[768px]:gap-1.5">
            <Button
              href={book.url}
              target="_blank"
              variant="primary"
              size="lg"
              className="!h-[48px] !w-[115px] !p-0 max-[768px]:w-19!"
            >
              구매하기
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="relative !h-[48px] !w-[115px] !items-start !justify-start !gap-0 !pt-[16px] !pr-0 !pb-0 !pl-[20px] !leading-[16px] text-text max-[768px]:w-23! max-[768px]:pl-3!"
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
