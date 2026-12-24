import { useState } from 'react'

type BookCoverProps = {
  src: string
  alt: string
  size: 'sm' | 'lg'
}

const sizeClass = {
  sm: 'h-[68px] w-[48px] bg-light-gray object-cover',
  lg: 'h-[280px] w-[210px] bg-white object-cover',
} as const

export function BookCover({ src, alt, size }: BookCoverProps) {
  const [failed, setFailed] = useState(false)
  const showFallback = !src || failed
  const classes = sizeClass[size]

  if (showFallback) {
    return (
      <div
        className={classes}
        role="img"
        aria-label={`${alt} 대체 이미지`}
      />
    )
  }

  const width = size === 'lg' ? 210 : 48
  const height = size === 'lg' ? 280 : 68

  return (
    <img
      className={classes}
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
