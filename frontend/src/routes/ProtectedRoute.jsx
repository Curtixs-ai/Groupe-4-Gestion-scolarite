import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ACCUEIL = { parent: '/parent', comptable: '/comptable', administrateur: '/admin' }

// Pendant le développement : false = toutes les pages sont ouvertes.
// À remettre à true avant la présentation et avant de fusionner.
const PROTEGER = false

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()

  if (!PROTEGER) return children

  if (!user) {
    return <Navigate to={role === 'parent' ? '/connexion' : '/connexion-personnel'} replace />
  }
  if (user.role !== role) {
    // Connecté, mais pas dans son espace : on le renvoie chez lui
    return <Navigate to={ACCUEIL[user.role]} replace />
  }
  return children
}