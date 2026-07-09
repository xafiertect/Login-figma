interface NetworkErrorBannerProps {
  onRetry: () => void
}

export function NetworkErrorBanner({ onRetry }: NetworkErrorBannerProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-md border border-error bg-error-bg px-3 py-2 text-sm text-error"
    >
      <span>Gagal terhubung ke server.</span>
      <button
        type="button"
        onClick={onRetry}
        className="shrink-0 rounded-md border border-error px-2 py-1 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Coba lagi
      </button>
    </div>
  )
}
