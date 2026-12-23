import type { ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import styles from './book-detail.module.css'

type BookDetailProps = {
  book: Book
  favoriteSlot?: ReactNode
  detailId: string
  onToggle: () => void
}

export function BookDetail({
  book,
  favoriteSlot,
  detailId,
  onToggle,
}: BookDetailProps) {
  const salePrice = book.salePrice
  const hasDiscount = salePrice !== null

  return (
    <div className={styles.detail} data-testid="book-detail">
      <div className={styles.coverWrap}>
        <BookCover src={book.thumbnail} alt={`${book.title} 큰 표지`} size="lg" />
        {favoriteSlot ? (
          <div className={styles.favorite}>{favoriteSlot}</div>
        ) : null}
      </div>
      <div className={styles.heading}>
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.authors}>{book.authors.join(', ')}</p>
      </div>
      <div className={styles.intro}>
        <p className={styles.introTitle}>책 소개</p>
        <p className={styles.contents}>{book.contents}</p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className={`${styles.detailToggle}`}
        aria-expanded="true"
        aria-controls={detailId}
        aria-label={`${book.title} 상세보기`}
        onClick={onToggle}
      >
        상세보기
        <span className={styles.chevron} aria-hidden="true">
          ⌃
        </span>
      </Button>
      <p className={styles.priceRow}>
        <span className={styles.priceLabel}>원가</span>
        <span className={hasDiscount ? styles.original : styles.price}>
          {formatPrice(book.price)}
        </span>
      </p>
      {hasDiscount ? (
        <p className={`${styles.priceRow} ${styles.saleRow}`}>
          <span className={styles.priceLabel}>할인가</span>
          <span className={styles.sale}>{formatPrice(salePrice)}</span>
        </p>
      ) : null}
      <Button
        href={book.url}
        target="_blank"
        variant="primary"
        size="lg"
        className={`${styles.buy}`}
      >
        구매하기
      </Button>
    </div>
  )
}
