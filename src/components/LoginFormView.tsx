import type { UseFormRegister, FieldErrors } from 'react-hook-form'
import type { LoginFormValues } from '../schemas/auth.schema'
import { AuthCard } from './ui/AuthCard'
import { TextField } from './ui/TextField'
import { PasswordField } from './ui/PasswordField'
import { Checkbox } from './ui/Checkbox'
import { Button } from './ui/Button'
import { SocialIconButton } from './ui/SocialIconButton'
import { GoogleIcon } from './ui/GoogleIcon'
import { GitHubIcon } from './ui/GitHubIcon'
import { FacebookIcon } from './ui/FacebookIcon'
import { FormAlert } from './ui/FormAlert'
import { NetworkErrorBanner } from './ui/NetworkErrorBanner'
import { RateLimitNotice } from './ui/RateLimitNotice'

interface LoginFormViewProps {
  register: UseFormRegister<LoginFormValues>
  errors: FieldErrors<LoginFormValues>
  onSubmit: (e: React.FormEvent) => void
  isSubmitting: boolean
  formError?: string
  networkError: boolean
  onRetryNetwork: () => void
  rateLimitSecondsRemaining?: number
  onGoogleSignIn: () => void
  googleLoading: boolean
}

export function LoginFormView({
  register,
  errors,
  onSubmit,
  isSubmitting,
  formError,
  networkError,
  onRetryNetwork,
  rateLimitSecondsRemaining,
  onGoogleSignIn,
  googleLoading,
}: LoginFormViewProps) {
  const isRateLimited =
    rateLimitSecondsRemaining !== undefined && rateLimitSecondsRemaining > 0
  const isDisabled = isSubmitting || isRateLimited

  return (
    <AuthCard title="Masuk">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {networkError && <NetworkErrorBanner onRetry={onRetryNetwork} />}
        {isRateLimited && (
          <RateLimitNotice secondsRemaining={rateLimitSecondsRemaining} />
        )}
        {formError && <FormAlert message={formError} />}

        <TextField
          label="Email"
          type="email"
          placeholder="username@gmail.com"
          autoComplete="email"
          error={errors.email?.message}
          disabled={isDisabled}
          {...register('email')}
        />

        <PasswordField
          label="Password"
          placeholder="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          disabled={isDisabled}
          {...register('password')}
        />

        <div className="flex items-center justify-between">
          <Checkbox
            label="Ingat saya"
            disabled={isDisabled}
            {...register('rememberMe')}
          />
          <a
            href="/forgot-password"
            className="text-xs font-medium text-white underline-offset-2 hover:underline"
          >
            Lupa password?
          </a>
        </div>

        <Button type="submit" loading={isSubmitting} disabled={isDisabled}>
          Masuk
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted">
          <div className="h-px flex-1 bg-white/15" />
          atau lanjutkan dengan
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <div className="flex justify-center gap-3">
          <SocialIconButton
            label="Masuk dengan Google"
            icon={<GoogleIcon />}
            type="button"
            onClick={onGoogleSignIn}
            loading={googleLoading}
            disabled={isDisabled || googleLoading}
          />
          <SocialIconButton
            label="Masuk dengan GitHub (segera hadir)"
            icon={<GitHubIcon />}
            type="button"
            disabled
          />
          <SocialIconButton
            label="Masuk dengan Facebook (segera hadir)"
            icon={<FacebookIcon />}
            type="button"
            disabled
          />
        </div>

        <p className="text-center text-xs text-muted">
          Belum punya akun?{' '}
          <span className="font-semibold text-white">Daftar gratis</span>
        </p>
      </form>
    </AuthCard>
  )
}
