import { Button } from '../button'

type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center gap-[var(--space-16)] py-[var(--space-48)]"
      role="alert"
    >
      <p className="m-0 text-[length:var(--font-caption-size)] font-[number:var(--font-caption-weight)] leading-[var(--font-caption-line)] text-text">
        {message}
      </p>
      <Button type="button" variant="outline" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  )
}
