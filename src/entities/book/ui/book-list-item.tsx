import { useId, useState, type ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import { BookDetail } from './book-detail'
import { DetailChevron } from './detail-chevron'
import styles from './book-list-item.module.css'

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
    <article className={styles.item}>
      {isExpanded ? (
        <div id={detailId}>
          <BookDetail
            book={book}
            favoriteSlot={favoriteSlot}
            detailId={detailId}
            onToggle={() => setExpanded(false)}
          />
        </div>
      ) : (
        <div className={styles.row}>
          <div className={styles.coverWrap}>
            <BookCover src={book.thumbnail} alt={`${book.title} 표지`} size="sm" />
            {favoriteSlot ? (
              <div className={styles.favorite}>{favoriteSlot}</div>
            ) : null}
          </div>
          <div className={styles.meta}>
            <h2 className={styles.title}>{book.title}</h2>
            <p className={styles.authors}>{book.authors.join(', ')}</p>
          </div>
          <p className={styles.price}>{formatPrice(displayPrice)}</p>
          <div className={styles.actions}>
            <Button
              href={book.url}
              target="_blank"
              variant="primary"
              size="lg"
              className={`${styles.action}`}
            >
              구매하기
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className={`${styles.action} ${styles.detail}`}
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
