interface FormAlertProps {
  message: string
}

export function FormAlert({ message }: FormAlertProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-md border border-error bg-error-bg px-3 py-2 text-sm text-error"
    >
      {message}
    </div>
  )
}
