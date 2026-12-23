import styles from './toggle-favorite.module.css'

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
      className={pressed ? `${styles.button} ${styles.pressed}` : styles.button}
      aria-pressed={pressed}
      aria-label={pressed ? `${title} 찜 해제` : `${title} 찜하기`}
      onClick={onToggle}
    >
      {pressed ? '♥' : '♡'}
    </button>
  )
}
