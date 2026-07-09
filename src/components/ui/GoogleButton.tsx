import { Button } from './Button'
import { GoogleIcon } from './GoogleIcon'
import type { ButtonHTMLAttributes } from 'react'

type GoogleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
}

export function GoogleButton({ loading, children, ...props }: GoogleButtonProps) {
  return (
    <Button variant="secondary" loading={loading} {...props}>
      {!loading && <GoogleIcon />}
      {children ?? 'Masuk dengan Google'}
    </Button>
  )
}
