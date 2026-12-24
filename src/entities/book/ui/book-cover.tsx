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

  const width = size === 'lg' ? 210 : 48
  const height = size === 'lg' ? 280 : 68

  return (
    <img
      className={size === 'lg' ? styles.coverLg : styles.coverSm}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
