import { tv, type VariantProps } from '@/shared/lib'

const chevron = tv({
  base: 'pointer-events-none absolute left-20.75 block h-2 w-3.5 text-ui-gray max-tablet:top-1/2 max-tablet:right-2 max-tablet:left-auto max-tablet:w-3 max-tablet:-translate-y-1/2',
  variants: {
    expanded: { true: 'top-5 rotate-180', false: 'top-5.25' },
  },
})

type DetailChevronProps = Required<VariantProps<typeof chevron>>

// Figma 상세보기 Vector: 14×8 아래 방향 화살표. 펼치면 중심 기준 180deg.
// Figma 접힌 Vector ink: 버튼 바깥 기준 x=84..97, y=22..29.
// 버튼 1px 테두리 때문에 absolute 좌표는 바깥 ink보다 1px 작다.
// Figma 펼친 Vector: 같은 14×8을 중심에서 180deg 뒤집어 가로·세로가 밀리지 않게 한다.
export function DetailChevron({ expanded }: DetailChevronProps) {
  return (
    <svg
      className={chevron({ expanded })}
      width="14"
      height="8"
      viewBox="0 0 14 8"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1.05 1.2 7 6.7 12.95 1.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
