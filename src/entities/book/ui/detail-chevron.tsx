import styles from './detail-chevron.module.css'

type DetailChevronProps = {
  expanded: boolean
}

// Figma 상세보기 Vector: 접히면 8×14를 rotate(90deg), 펼치면 rotate(-90deg).
export function DetailChevron({ expanded }: DetailChevronProps) {
  return (
    <svg
      className={expanded ? styles.expanded : styles.collapsed}
      width="8"
      height="14"
      viewBox="0 0 8 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1.35 1.35 6.55 7 1.35 12.65"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
