import iconBook from './icon-book.png'

type EmptyStateProps = {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div
      className="flex h-[120px] w-[160px] flex-col items-center"
      role="status"
    >
      <img
        className="block h-[80px] w-[80px] max-[768px]:size-16"
        src={iconBook}
        alt=""
        width={80}
        height={80}
      />
      <p className="mt-[24px] mb-0 w-full whitespace-nowrap text-center text-[length:var(--font-caption-size)] font-[number:var(--font-caption-weight)] leading-[var(--font-caption-line)] text-text max-[768px]:mt-4">
        {message}
      </p>
    </div>
  )
}
