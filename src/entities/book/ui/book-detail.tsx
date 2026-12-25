import type { ReactNode } from 'react'
import { formatPrice } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import { DetailChevron } from './detail-chevron'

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

  // 소개 시작점 296 + 본문 360 + 간격 16 + 구매 버튼 240 + 여백 16 = 928px.
  // 이보다 좁으면 가격과 구매 버튼이 소개 아래의 별도 행을 쓴다.
  return (
    <div
      className="relative box-border h-[344px] w-full border-b border-divider bg-white max-tablet:flex max-tablet:h-auto max-tablet:flex-col max-tablet:gap-[var(--space-16)] max-tablet:p-[var(--space-16)]
        @max-detail/detail:grid @max-detail/detail:h-auto @max-detail/detail:grid-cols-[210px_minmax(0,1fr)_240px] @max-detail/detail:gap-x-[var(--space-24)] @max-detail/detail:gap-y-[var(--space-16)] @max-detail/detail:px-[var(--space-16)] @max-detail/detail:py-[var(--space-24)]"
      data-testid="book-detail"
    >
      <div className="absolute top-[24px] left-[54px] h-[280px] w-[210px] max-tablet:relative max-tablet:top-auto max-tablet:left-auto max-tablet:mx-auto max-tablet:self-center
        @max-detail/detail:relative @max-detail/detail:inset-auto @max-detail/detail:row-span-3">
        <BookCover src={book.thumbnail} alt={`${book.title} 큰 표지`} size="lg" />
        {favoriteSlot ? (
          <div className="absolute top-[8px] left-[178px] h-[24px] w-[24px]">
            {favoriteSlot}
          </div>
        ) : null}
      </div>
      <div className="absolute top-[44px] left-[296px] flex max-w-[calc(100%-296px-16px-115px-16px)] min-w-0 items-center gap-[var(--space-16)] max-tablet:static max-tablet:max-w-full max-tablet:flex-wrap
        @max-detail/detail:static @max-detail/detail:col-span-2 @max-detail/detail:min-h-[48px] @max-detail/detail:max-w-none @max-detail/detail:flex-wrap @max-detail/detail:gap-y-[var(--space-4)] @max-detail/detail:pr-[131px]">
        <h3 className="m-0 min-w-0 overflow-hidden text-[length:var(--font-h3-size)] font-[number:var(--font-weight-bold)] leading-[var(--font-h3-line)] text-ellipsis whitespace-nowrap text-title max-tablet:overflow-visible max-tablet:text-clip max-tablet:whitespace-normal wrap-anywhere
          @max-detail/detail:whitespace-normal">
          {book.title}
        </h3>
        <p className="m-0 flex-none overflow-hidden text-[length:var(--font-caption-medium-size)] font-[number:var(--font-weight-medium)] leading-[var(--font-caption-medium-line)] text-ellipsis whitespace-nowrap text-subtitle max-tablet:overflow-visible max-tablet:text-clip max-tablet:whitespace-normal wrap-anywhere max-tablet:max-w-full
          @max-detail/detail:max-w-full @max-detail/detail:whitespace-normal">
          {book.authors.join(', ')}
        </p>
      </div>
      <div className="absolute top-[86px] left-[296px] h-[218px] w-[360px] max-tablet:static max-tablet:h-auto max-tablet:w-full
        @max-detail/detail:static @max-detail/detail:col-span-2 @max-detail/detail:h-auto @max-detail/detail:w-full">
        <p className="m-0 text-[length:var(--font-caption-medium-size)] font-[number:var(--font-weight-bold)] leading-[26px] text-title">
          책 소개
        </p>
        <p className="mt-[12px] mb-0 h-[180px] overflow-hidden text-[length:var(--font-intro-size)] font-[number:var(--font-small-weight)] leading-[var(--font-intro-line)] text-title max-tablet:h-auto wrap-anywhere
          @max-detail/detail:h-auto">
          {book.contents}
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="absolute top-[26px] right-[16px] !h-[48px] !w-[115px] !items-start !justify-start !gap-0 !pt-[13px] !pr-0 !pb-0 !pl-[20px] !leading-[22px] text-text max-tablet:relative max-tablet:top-auto max-tablet:right-auto max-tablet:bottom-auto max-tablet:left-auto max-tablet:self-end max-tablet:w-23! max-tablet:pl-3!"
        aria-expanded="true"
        aria-controls={detailId}
        aria-label={`${book.title} 상세보기`}
        onClick={onToggle}
      >
        상세보기
        <DetailChevron expanded />
      </Button>
      <div className="contents @max-detail/detail:flex @max-detail/detail:flex-col @max-detail/detail:justify-center @max-detail/detail:gap-[var(--space-8)]">
        <p className="absolute right-[20px] bottom-[150px] m-0 flex flex-row items-center justify-end gap-[var(--space-8)] max-tablet:static max-tablet:top-auto max-tablet:right-auto max-tablet:bottom-auto max-tablet:left-auto max-tablet:self-end
          @max-detail/detail:static">
          <span className="text-right text-[length:var(--font-small-size)] font-[number:var(--font-weight-medium)] leading-[22px] text-subtitle">
            원가
          </span>
          <span
            className={
              hasDiscount
                ? 'text-[length:var(--font-original-size)] font-[number:var(--font-weight-price)] leading-[var(--font-original-line)] text-title line-through'
                : 'text-[length:var(--font-h3-size)] font-[number:var(--font-weight-bold)] leading-[var(--font-h3-line)] text-title'
            }
          >
            {formatPrice(book.price)}
          </span>
        </p>
        {hasDiscount ? (
          <p className="absolute right-[20px] bottom-[116px] m-0 flex flex-row items-center justify-end gap-[var(--space-8)] max-tablet:static max-tablet:top-auto max-tablet:right-auto max-tablet:bottom-auto max-tablet:left-auto max-tablet:self-end
            @max-detail/detail:static">
            <span className="text-right text-[length:var(--font-small-size)] font-[number:var(--font-weight-medium)] leading-[22px] text-subtitle">
              할인가
            </span>
            <span className="text-[length:var(--font-h3-size)] font-[number:var(--font-weight-bold)] leading-[var(--font-h3-line)] text-title">
              {formatPrice(salePrice)}
            </span>
          </p>
        ) : null}
      </div>
      <Button
        href={book.url}
        target="_blank"
        variant="primary"
        size="lg"
        className="absolute right-[16px] bottom-[40px] !h-[48px] !w-[240px] !px-[20px] !py-[13px] !text-[length:var(--font-caption-size)] !font-[number:var(--font-weight-medium)] !leading-[var(--font-body-regular-line)] max-tablet:static max-tablet:top-auto max-tablet:right-auto max-tablet:bottom-auto max-tablet:left-auto max-tablet:!w-full max-tablet:self-stretch
          @max-detail/detail:static @max-detail/detail:self-center"
      >
        구매하기
      </Button>
    </div>
  )
}
