import { useState } from 'react'
import { tv, type VariantProps } from '@/shared/lib'

const cover = tv({
  base: 'block object-cover',
  variants: {
    size: { sm: 'bg-light-gray', lg: 'bg-white' },
  },
})

type CoverSize = NonNullable<VariantProps<typeof cover>['size']>

const dimensions = {
  sm: { width: 48, height: 68 },
  lg: { width: 210, height: 280 },
} satisfies Record<CoverSize, { width: number; height: number }>

type BookCoverProps = {
  src: string
  alt: string
  size: CoverSize
}

export function BookCover({ src, alt, size }: BookCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const frame = dimensions[size]
  const className = cover({ size })

  if (!src || failedSrc === src) {
    return <div className={className} style={frame} role="img" aria-label={`${alt} 대체 이미지`} />
  }

  return (
    <img
      className={className}
      style={frame}
      {...frame}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  )
}
