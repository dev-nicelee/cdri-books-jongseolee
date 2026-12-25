import { Button } from '../button'

type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 py-12"
      role="alert"
    >
      <p className="m-0 text-caption text-text">
        {message}
      </p>
      <Button type="button" variant="outline" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  )
}
