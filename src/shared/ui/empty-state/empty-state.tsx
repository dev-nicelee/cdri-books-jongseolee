import iconBook from './icon-book.png'

type EmptyStateProps = {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div
      className="flex h-30 w-40 flex-col items-center self-center"
      role="status"
    >
      <img
        className="block size-20 max-tablet:size-16"
        src={iconBook}
        alt=""
        width={80}
        height={80}
      />
      <p className="mt-6 mb-0 w-full whitespace-nowrap text-center text-caption text-text tablet:no-locl tablet:relative tablet:left-px max-tablet:mt-4">
        {message}
      </p>
    </div>
  )
}
