import type { ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import styles from './book-detail.module.css'

type BookDetailProps = {
  book: Book
  favoriteSlot?: ReactNode
}

export function BookDetail({ book, favoriteSlot }: BookDetailProps) {
  const salePrice = book.salePrice
  const hasDiscount = salePrice !== null

  return (
    <div className={styles.detail} data-testid="book-detail">
      <div className={styles.coverWrap}>
        {book.thumbnail ? (
          <img
            className={styles.cover}
            src={book.thumbnail}
            alt={`${book.title} 큰 표지`}
          />
        ) : (
          <div className={styles.coverFallback} aria-hidden="true" />
        )}
        {favoriteSlot ? (
          <div className={styles.favorite}>{favoriteSlot}</div>
        ) : null}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.authors}>{book.authors.join(', ')}</p>
        <p className={styles.contents}>{book.contents}</p>
      </div>
      <div className={styles.side}>
        <p className={hasDiscount ? styles.original : styles.price}>
          {formatPrice(book.price)}
        </p>
        {hasDiscount ? (
          <p className={styles.sale}>{formatPrice(salePrice)}</p>
        ) : null}
        <Button href={book.url} target="_blank" variant="primary" fullWidth>
          구매하기
        </Button>
      </div>
    </div>
  )
}
