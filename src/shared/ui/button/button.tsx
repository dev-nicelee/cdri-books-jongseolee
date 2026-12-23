import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from 'react'
import styles from './button.module.css'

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
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  )

  const content = (
    <>
      {loading ? (
        <span
          className={styles.spinner}
          aria-hidden="true"
          data-testid="button-spinner"
        />
      ) : null}
      {!loading && icon ? <span className={styles.icon}>{icon}</span> : null}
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
