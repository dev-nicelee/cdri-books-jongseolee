import { extendTailwindMerge } from 'tailwind-merge'
import { createTV } from 'tailwind-variants/lite'

// text-caption 등의 크기를 글자색과 같은 그룹으로 병합하면 한쪽이 사라진다.
export const tv = createTV({
  twMerge: extendTailwindMerge({
    extend: {
      theme: {
        text: [
          'title1', 'title2', 'title3', 'body1', 'body2', 'body2-bold', 'body-regular',
          'caption', 'caption-medium', 'small', 'h2', 'h3', 'intro', 'original',
        ],
        radius: ['4', '8', 'search', 'panel'],
        spacing: ['control-sm', 'control-md', 'control-lg', 'action', 'content', 'header', 'search'],
      },
    },
  }),
})

export type { VariantProps } from 'tailwind-variants/lite'
