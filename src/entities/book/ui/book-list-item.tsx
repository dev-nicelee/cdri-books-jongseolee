import { useId, useState, type ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import { BookDetail } from './book-detail'
import styles from './book-list-item.module.css'

type BookListItemProps = {
  book: Book
  favoriteSlot?: ReactNode
}

export function BookListItem({ book, favoriteSlot }: BookListItemProps) {
  const [expanded, setExpanded] = useState(false)
  const detailId = useId()
  const displayPrice = book.salePrice ?? book.price

  return (
    <article className={styles.item}>
      {expanded ? (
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
              aria-expanded={expanded}
              aria-controls={detailId}
              aria-label={`${book.title} 상세보기`}
              onClick={() => setExpanded(true)}
            >
              상세보기
              <span className={styles.chevron} aria-hidden="true">
                ⌄
              </span>
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
