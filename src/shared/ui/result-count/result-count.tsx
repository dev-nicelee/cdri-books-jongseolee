type ResultCountProps = {
  label: string
  count: number
}

export function ResultCount({ label, count }: ResultCountProps) {
  return (
    <p
      className="m-0 flex items-start gap-[var(--space-16)] text-[length:var(--font-body-regular-size)] font-[number:var(--font-weight-medium)] leading-[var(--font-body-regular-line)] text-title"
      aria-live="polite"
    >
      <span>{label}</span>{' '}
      <span className="text-title">
        총 <span className="text-primary">{count}</span>건
      </span>
    </p>
  )
}
