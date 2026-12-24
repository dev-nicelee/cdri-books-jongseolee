import { LikeIcon } from './like-icons'

type ToggleFavoriteProps = {
  pressed: boolean
  title: string
  onToggle: () => void
}

export function ToggleFavorite({
  pressed,
  title,
  onToggle,
}: ToggleFavoriteProps) {
  return (
    <button
      type="button"
      className={`relative block h-full w-full cursor-pointer border-0 bg-transparent p-0 after:absolute after:top-1/2 after:left-1/2 after:h-[44px] after:w-[44px] after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] focus-visible:rounded-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 [&_svg]:block [&_svg]:h-full [&_svg]:w-full ${
        pressed ? 'text-red' : 'text-white'
      }`}
      aria-pressed={pressed}
      aria-label={pressed ? `${title} 찜 해제` : `${title} 찜하기`}
      onClick={onToggle}
    >
      <LikeIcon pressed={pressed} />
    </button>
  )
}
