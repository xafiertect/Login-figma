import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, id, className = '', ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const errorId = `${inputId}-error`

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-white">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`rounded-md border bg-glass px-3 py-2 text-white placeholder:text-muted outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${
            error ? 'border-error' : 'border-border-muted'
          } ${className}`}
          {...props}
        />
        <p
          id={errorId}
          role="alert"
          aria-live="polite"
          className="min-h-[1.25rem] text-sm text-error"
        >
          {error}
        </p>
      </div>
    )
  },
)

TextField.displayName = 'TextField'
