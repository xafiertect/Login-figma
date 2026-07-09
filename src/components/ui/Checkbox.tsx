import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, id, className = '', ...props }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId

    return (
      <div className="flex items-center gap-2">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className={`h-4 w-4 rounded border-border-muted text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
          {...props}
        />
        <label htmlFor={inputId} className="text-xs text-muted select-none">
          {label}
        </label>
      </div>
    )
  },
)

Checkbox.displayName = 'Checkbox'
