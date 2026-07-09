import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'

export function HomePage() {
  const { user, isAuthenticated, logout } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white">
      <p>Berhasil masuk sebagai {user?.email}</p>
      <Button onClick={logout}>Keluar</Button>
    </div>
  )
}
