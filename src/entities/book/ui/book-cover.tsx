import { useState } from 'react'
import styles from './book-cover.module.css'

type BookCoverProps = {
  src: string
  alt: string
  size: 'sm' | 'lg'
}

export function BookCover({ src, alt, size }: BookCoverProps) {
  const [failed, setFailed] = useState(false)
  const showFallback = !src || failed

  if (showFallback) {
    return (
      <div
        className={size === 'lg' ? styles.fallbackLg : styles.fallbackSm}
        role="img"
        aria-label={`${alt} 대체 이미지`}
      />
    )
  }

  return (
    <img
      className={size === 'lg' ? styles.coverLg : styles.coverSm}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  )
}
