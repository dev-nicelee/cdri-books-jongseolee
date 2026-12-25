type DetailChevronProps = {
  expanded: boolean
}

// Figma 상세보기 Vector: 14×8 아래 방향 화살표. 펼치면 중심 기준 180deg.
// Figma 접힌 Vector ink: 버튼 바깥 기준 x=84..97, y=22..29.
// 버튼 1px 테두리 때문에 absolute 좌표는 바깥 ink보다 1px 작다.
// Figma 펼친 Vector: 같은 14×8을 중심에서 180deg 뒤집어 가로·세로가 밀리지 않게 한다.
export function DetailChevron({ expanded }: DetailChevronProps) {
  return (
    <svg
      className={`pointer-events-none absolute block h-[8px] w-[14px] text-ui-gray max-[768px]:top-1/2 max-[768px]:right-2 max-[768px]:left-auto max-[768px]:w-3 max-[768px]:-translate-y-1/2 ${
        expanded ? 'top-[20px] left-[83px] rotate-180' : 'top-[21px] left-[83px]'
      }`}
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
