import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from 'react'
import { tv, type VariantProps } from '@/shared/lib'

const buttonStyles = tv({
  base: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-8 border disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  variants: {
    variant: {
      primary: 'border-transparent bg-primary text-white',
      secondary: 'border-transparent bg-light-gray text-text',
      outline: 'border-gray bg-white text-text',
      ghost: 'border-transparent bg-transparent text-title',
    },
    size: {
      sm: 'min-h-control-sm px-3 text-caption',
      md: 'min-h-control-md px-4 text-body2',
      lg: 'min-h-control-lg px-5 text-caption max-tablet:min-h-10',
    },
  },
  compoundVariants: [
    {
      variant: 'secondary',
      size: 'lg',
      class: 'justify-start gap-0 pr-0 max-tablet:pl-3 tablet:items-start tablet:pt-4',
    },
  ],
  defaultVariants: { variant: 'primary', size: 'md' },
})

type Options = VariantProps<typeof buttonStyles>
export type ButtonVariant = NonNullable<Options['variant']>
export type ButtonSize = NonNullable<Options['size']>

type CommonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  children: ReactNode
  className?: string
}

type ButtonAsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled' | 'children'> & {
    href?: undefined
    target?: never
    rel?: never
  }

type ButtonAsLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> & {
    href: string
  }

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps

export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    disabled = false,
    loading = false,
    children,
    className,
  } = props

  const isDisabled = disabled || loading
  const classes = buttonStyles({ variant, size, className })

  const content = (
    <>
      {loading ? (
        <span
          className="h-[14px] w-[14px] animate-[button-spin_0.7s_linear_infinite] rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
          data-testid="button-spinner"
        />
      ) : null}
      <span>{children}</span>
    </>
  )

  if ('href' in props && props.href !== undefined) {
    const {
      href,
      target,
      rel,
      onClick,
      variant: _variant,
      size: _size,
      disabled: _disabled,
      loading: _loading,
      children: _children,
      className: _className,
      ...anchorProps
    } = props
    void _variant
    void _size
    void _disabled
    void _loading
    void _children
    void _className
    const safeRel = target === '_blank' ? 'noopener noreferrer' : rel

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (isDisabled) {
        event.preventDefault()
        return
      }
      onClick?.(event)
    }

    return (
      <a
        {...anchorProps}
        href={isDisabled ? undefined : href}
        target={target}
        rel={safeRel}
        className={classes}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        onClick={handleClick}
      >
        {content}
      </a>
    )
  }

  const {
    type = 'button',
    onClick,
    variant: _variant,
    size: _size,
    disabled: _disabled,
    loading: _loading,
    children: _children,
    className: _className,
    href: _href,
    ...buttonProps
  } = props
  void _variant
  void _size
  void _disabled
  void _loading
  void _children
  void _className
  void _href

  return (
    <button
      {...buttonProps}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={onClick}
    >
      {content}
    </button>
  )
}
