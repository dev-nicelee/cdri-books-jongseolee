import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

type CommonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  icon?: ReactNode
  fullWidth?: boolean
  children: ReactNode
  className?: string
}

type ButtonAsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled' | 'children'> & {
    href?: undefined
  }

type ButtonAsLinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> & {
    href: string
  }

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps

const variantClass: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-primary text-white',
  secondary: 'border-transparent bg-light-gray text-title',
  outline: 'border-gray bg-white text-text',
  ghost: 'border-transparent bg-transparent text-title',
}

const sizeClass: Record<ButtonSize, string> = {
  sm: 'min-h-[32px] px-[var(--space-12)] text-[length:var(--font-caption-size)] font-[number:var(--font-caption-weight)] leading-[var(--font-caption-line)]',
  md: 'min-h-[36px] px-[var(--space-16)] text-[length:var(--font-body2-size)] font-[number:var(--font-body2-weight)] leading-[var(--font-body2-line)]',
  lg: 'min-h-[48px] px-[var(--space-20)] text-[length:var(--font-caption-size)] font-[number:var(--font-caption-weight)] leading-[var(--font-caption-line)]',
}

function cx(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(' ')
}

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    fullWidth = false,
    children,
    className,
  } = props

  const isDisabled = disabled || loading
  const classes = cx(
    'inline-flex cursor-pointer items-center justify-center gap-[var(--space-8)] rounded-8 border font-medium leading-[var(--font-caption-line)] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    variantClass[variant],
    sizeClass[size],
    fullWidth && 'w-full',
    className,
  )

  const content = (
    <>
      {loading ? (
        <span
          className="h-[14px] w-[14px] animate-[button-spin_0.7s_linear_infinite] rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
          data-testid="button-spinner"
        />
      ) : null}
      {!loading && icon ? <span className="inline-flex">{icon}</span> : null}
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
      icon: _icon,
      fullWidth: _fullWidth,
      children: _children,
      className: _className,
      ...anchorProps
    } = props
    void _variant
    void _size
    void _disabled
    void _loading
    void _icon
    void _fullWidth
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
    icon: _icon,
    fullWidth: _fullWidth,
    children: _children,
    className: _className,
    href: _href,
    ...buttonProps
  } = props
  void _variant
  void _size
  void _disabled
  void _loading
  void _icon
  void _fullWidth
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
