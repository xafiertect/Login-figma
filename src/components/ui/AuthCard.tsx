import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  children: ReactNode
}

export function AuthCard({ title, children }: AuthCardProps) {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-gradient-to-br from-[#3b7dd8] via-[#1c4f8f] to-[#081226] px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-sky-300/50 blur-3xl" />
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-sky-400/45 blur-3xl" />
        <div className="absolute -bottom-20 left-1/4 h-64 w-64 rounded-full bg-blue-100/30 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm rounded-card border border-border bg-glass p-8 shadow-2xl backdrop-blur-xl">
        <p className="mb-6 text-center text-sm font-semibold text-white">Your logo</p>
        <h1 className="mb-5 text-xl font-semibold text-white">{title}</h1>
        {children}
      </div>
    </div>
  )
}
