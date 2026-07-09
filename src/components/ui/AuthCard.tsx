import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  children: ReactNode
}

export function AuthCard({ title, children }: AuthCardProps) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-glass p-8 shadow-xl backdrop-blur-xl">
        <h1 className="mb-6 text-center text-xl font-semibold text-white">
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}
