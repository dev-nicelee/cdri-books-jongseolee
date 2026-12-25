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
      className="relative box-border h-[344px] w-full border-b border-divider bg-white max-[768px]:flex max-[768px]:h-auto max-[768px]:flex-col max-[768px]:gap-[var(--space-16)] max-[768px]:p-[var(--space-16)]
        @max-[928px]/detail:grid @max-[928px]/detail:h-auto @max-[928px]/detail:grid-cols-[210px_minmax(0,1fr)_240px] @max-[928px]/detail:gap-x-[var(--space-24)] @max-[928px]/detail:gap-y-[var(--space-16)] @max-[928px]/detail:px-[var(--space-16)] @max-[928px]/detail:py-[var(--space-24)]"
      data-testid="book-detail"
    >
      <div className="absolute top-[24px] left-[54px] h-[280px] w-[210px] max-[768px]:relative max-[768px]:top-auto max-[768px]:left-auto max-[768px]:mx-auto max-[768px]:self-center
        @max-[928px]/detail:relative @max-[928px]/detail:inset-auto @max-[928px]/detail:row-span-3">
        <BookCover src={book.thumbnail} alt={`${book.title} 큰 표지`} size="lg" />
        {favoriteSlot ? (
          <div className="absolute top-[8px] left-[178px] h-[24px] w-[24px]">
            {favoriteSlot}
          </div>
        ) : null}
      </div>
      <div className="absolute top-[44px] left-[296px] flex max-w-[calc(100%-296px-16px-115px-16px)] min-w-0 items-center gap-[var(--space-16)] max-[768px]:static max-[768px]:max-w-full max-[768px]:flex-wrap
        @max-[928px]/detail:static @max-[928px]/detail:col-span-2 @max-[928px]/detail:min-h-[48px] @max-[928px]/detail:max-w-none @max-[928px]/detail:flex-wrap @max-[928px]/detail:gap-y-[var(--space-4)] @max-[928px]/detail:pr-[131px]">
        <h3 className="m-0 min-w-0 overflow-hidden text-[length:var(--font-h3-size)] font-[number:var(--font-weight-bold)] leading-[var(--font-h3-line)] text-ellipsis whitespace-nowrap text-title max-[768px]:overflow-visible max-[768px]:text-clip max-[768px]:whitespace-normal wrap-anywhere
          @max-[928px]/detail:whitespace-normal">
          {book.title}
        </h3>
        <p className="m-0 flex-none overflow-hidden text-[length:var(--font-caption-medium-size)] font-[number:var(--font-weight-medium)] leading-[var(--font-caption-medium-line)] text-ellipsis whitespace-nowrap text-subtitle max-[768px]:overflow-visible max-[768px]:text-clip max-[768px]:whitespace-normal wrap-anywhere max-[768px]:max-w-full
          @max-[928px]/detail:max-w-full @max-[928px]/detail:whitespace-normal">
          {book.authors.join(', ')}
        </p>
      </div>
      <div className="absolute top-[86px] left-[296px] h-[218px] w-[360px] max-[768px]:static max-[768px]:h-auto max-[768px]:w-full
        @max-[928px]/detail:static @max-[928px]/detail:col-span-2 @max-[928px]/detail:h-auto @max-[928px]/detail:w-full">
        <p className="m-0 text-[length:var(--font-caption-medium-size)] font-[number:var(--font-weight-bold)] leading-[26px] text-title">
          책 소개
        </p>
        <p className="mt-[12px] mb-0 h-[180px] overflow-hidden text-[length:var(--font-intro-size)] font-[number:var(--font-small-weight)] leading-[var(--font-intro-line)] text-title max-[768px]:h-auto wrap-anywhere
          @max-[928px]/detail:h-auto">
          {book.contents}
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="absolute top-[26px] right-[16px] !h-[48px] !w-[115px] !items-start !justify-start !gap-0 !pt-[13px] !pr-0 !pb-0 !pl-[20px] !leading-[22px] text-text max-[768px]:relative max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:self-end max-[768px]:w-23! max-[768px]:pl-3!"
        aria-expanded="true"
        aria-controls={detailId}
        aria-label={`${book.title} 상세보기`}
        onClick={onToggle}
      >
        상세보기
        <DetailChevron expanded />
      </Button>
      <div className="contents @max-[928px]/detail:flex @max-[928px]/detail:flex-col @max-[928px]/detail:justify-center @max-[928px]/detail:gap-[var(--space-8)]">
        <p className="absolute right-[20px] bottom-[150px] m-0 flex flex-row items-center justify-end gap-[var(--space-8)] max-[768px]:static max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:self-end
          @max-[928px]/detail:static">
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
          <p className="absolute right-[20px] bottom-[116px] m-0 flex flex-row items-center justify-end gap-[var(--space-8)] max-[768px]:static max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:self-end
            @max-[928px]/detail:static">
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
        className="absolute right-[16px] bottom-[40px] !h-[48px] !w-[240px] !px-[20px] !py-[13px] !text-[length:var(--font-caption-size)] !font-[number:var(--font-weight-medium)] !leading-[var(--font-body-regular-line)] max-[768px]:static max-[768px]:top-auto max-[768px]:right-auto max-[768px]:bottom-auto max-[768px]:left-auto max-[768px]:!w-full max-[768px]:self-stretch
          @max-[928px]/detail:static @max-[928px]/detail:self-center"
      >
        구매하기
      </Button>
    </div>
  )
}
