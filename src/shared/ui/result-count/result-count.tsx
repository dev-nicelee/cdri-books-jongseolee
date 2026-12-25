type ResultCountProps = {
  label: string
  count: number
}

export function ResultCount({ label, count }: ResultCountProps) {
  return (
    <p
      className="m-0 flex items-start gap-4 text-body-regular text-title tablet:no-locl"
      aria-live="polite"
    >
      <span>{label}</span>{' '}
      <span className="text-title">
        총 <span className="text-primary">{count}</span>건
      </span>
    </p>
  )
}
