interface RateLimitNoticeProps {
  secondsRemaining: number
}

export function RateLimitNotice({ secondsRemaining }: RateLimitNoticeProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-md border border-error bg-error-bg px-3 py-2 text-sm text-error"
    >
      Terlalu banyak percobaan. Coba lagi dalam {secondsRemaining} detik.
    </div>
  )
}
