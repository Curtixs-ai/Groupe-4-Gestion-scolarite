import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ACCUEIL = { parent: '/parent', comptable: '/comptable', admin: '/admin' }

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to={role === 'parent' ? '/connexion' : '/connexion-personnel'} replace />
  }
  if (user.role !== role) {
    // Connecté, mais pas dans son espace : on le renvoie chez lui
    return <Navigate to={ACCUEIL[user.role]} replace />
  }
  return children
}