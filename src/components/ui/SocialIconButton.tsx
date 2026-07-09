import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Button } from './Button'

interface SocialIconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  icon: ReactNode
  loading?: boolean
}

export function SocialIconButton({
  label,
  icon,
  loading,
  ...props
}: SocialIconButtonProps) {
  return (
    <Button variant="icon" loading={loading} aria-label={label} title={label} {...props}>
      {!loading && icon}
    </Button>
  )
}
