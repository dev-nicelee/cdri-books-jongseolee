import styles from './detail-chevron.module.css'

type DetailChevronProps = {
  expanded: boolean
}

// Figma 상세보기 Vector: 14×8 아래 방향 화살표. 펼치면 중심 기준 180deg.
export function DetailChevron({ expanded }: DetailChevronProps) {
  return (
    <svg
      className={expanded ? styles.expanded : styles.collapsed}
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
