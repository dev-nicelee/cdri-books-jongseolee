import type { ReactNode } from 'react'
import { formatPrice, tv } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { Book } from '../model/types'
import { BookCover } from './book-cover'
import { DetailChevron } from './detail-chevron'

const priceAmount = tv({
  // Figma와 같은 18/26px에서도 Noto Sans KR의 제목과 금액은 기준선이 1px 낮다.
  base: 'whitespace-nowrap text-title tablet:relative tablet:bottom-px',
  variants: {
    // 시안의 다섯 자리 금액 칸은 76px 고정. 더 긴 금액은 오른쪽 기준으로 왼쪽으로 확장한다.
    wide: { false: 'w-19', true: 'min-w-19' },
    discounted: { true: 'text-original line-through', false: 'text-h3' },
  },
})

function priceStyle(amount: number, discounted = false) {
  return priceAmount({ discounted, wide: amount >= 100_000 })
}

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

  // 하단 구분선이 344px 프레임 내부의 bottom 기준점을 밀지 않도록 가상 요소로 그린다.
  // 소개 시작점 296 + 본문 360 + 간격 16 + 구매 버튼 240 + 여백 16 = 928px.
  // 이보다 좁으면 가격과 구매 버튼이 소개 아래의 별도 행을 쓴다.
  return (
    <div
      className="relative box-border h-86 w-full bg-white after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-divider max-tablet:flex max-tablet:h-auto max-tablet:flex-col max-tablet:gap-4 max-tablet:p-4
        @max-detail/detail:grid @max-detail/detail:h-auto @max-detail/detail:grid-cols-[max-content_minmax(0,1fr)_max-content] @max-detail/detail:gap-x-6 @max-detail/detail:gap-y-4 @max-detail/detail:px-4 @max-detail/detail:py-6"
      data-testid="book-detail"
    >
      <div className="absolute top-6 left-13.5 w-fit max-tablet:relative max-tablet:top-auto max-tablet:left-auto max-tablet:mx-auto max-tablet:self-center
        @max-detail/detail:relative @max-detail/detail:inset-auto @max-detail/detail:row-span-3 @max-detail/detail:self-start">
        <BookCover src={book.thumbnail} alt={`${book.title} 큰 표지`} size="lg" />
        {favoriteSlot ? (
          <div className="absolute top-2 right-2 size-6">
            {favoriteSlot}
          </div>
        ) : null}
      </div>
      <div className="absolute top-11 right-36.75 left-74 flex min-w-0 items-center gap-4 max-tablet:static max-tablet:flex-wrap
        @max-detail/detail:static @max-detail/detail:col-span-2 @max-detail/detail:min-h-control-lg @max-detail/detail:flex-wrap @max-detail/detail:gap-y-1 @max-detail/detail:pr-32.75">
        <h3 className="m-0 min-w-0 overflow-hidden text-h3 tablet:relative tablet:bottom-px text-ellipsis whitespace-nowrap text-title max-tablet:overflow-visible max-tablet:text-clip max-tablet:whitespace-normal wrap-anywhere
          @max-detail/detail:overflow-visible @max-detail/detail:whitespace-normal">
          {book.title}
        </h3>
        <p className="m-0 max-w-1/2 flex-none overflow-hidden text-caption-medium text-ellipsis whitespace-nowrap text-subtitle max-tablet:overflow-visible max-tablet:text-clip max-tablet:whitespace-normal wrap-anywhere max-tablet:max-w-full
          @max-detail/detail:max-w-full @max-detail/detail:overflow-visible @max-detail/detail:whitespace-normal">
          {book.authors.join(', ')}
        </p>
      </div>
      <div className="absolute top-21.5 left-74 h-54.5 w-90 max-tablet:static max-tablet:h-auto max-tablet:w-full
        @max-detail/detail:static @max-detail/detail:col-span-2 @max-detail/detail:h-auto @max-detail/detail:w-full">
        <p className="m-0 text-caption-medium font-bold leading-6.5 text-title">
          책 소개
        </p>
        <p className="mt-3 mb-0 h-45 overflow-hidden text-intro whitespace-pre-line text-title max-tablet:h-auto wrap-anywhere
          @max-detail/detail:h-auto">
          {book.contents}
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="absolute top-6.5 right-4 w-action leading-5.5 tablet:pt-3 max-tablet:relative max-tablet:inset-auto max-tablet:w-23 max-tablet:self-end"
        aria-expanded="true"
        aria-controls={detailId}
        aria-label={`${book.title} 상세보기`}
        onClick={onToggle}
      >
        상세보기
        <DetailChevron expanded />
      </Button>
      <div className="contents @max-detail/detail:flex @max-detail/detail:flex-col @max-detail/detail:justify-center @max-detail/detail:gap-2">
        <p className="absolute right-5 bottom-37.5 m-0 flex flex-row items-center justify-end gap-2 max-tablet:static max-tablet:self-end
          @max-detail/detail:static">
          <span className="w-9.25 text-right text-small leading-5.5 text-subtitle">
            원가
          </span>
          <span className={priceStyle(book.price, hasDiscount)}>
            {formatPrice(book.price)}
          </span>
        </p>
        {hasDiscount ? (
          <p className="absolute right-5 bottom-29 m-0 flex flex-row items-center justify-end gap-2 max-tablet:static max-tablet:self-end
            @max-detail/detail:static">
            <span className="w-9.25 text-right text-small leading-5.5 text-subtitle">
              할인가
            </span>
            <span className={priceStyle(salePrice)}>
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
        className="absolute right-4 bottom-10 w-60 text-body-regular tablet:h-control-lg tablet:pt-3 tablet:pb-3.5 max-tablet:static max-tablet:w-full max-tablet:self-stretch @max-detail/detail:static @max-detail/detail:self-center"
      >
        구매하기
      </Button>
    </div>
  )
}
