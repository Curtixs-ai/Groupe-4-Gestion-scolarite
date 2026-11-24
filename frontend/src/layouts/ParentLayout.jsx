import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ParentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/connexion')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 220, padding: 20, background: '#f1f5f9' }}>
        <h2>EduGestion</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <NavLink to="/parent">Accueil</NavLink>
          <NavLink to="/parent/enfants">Mes enfants</NavLink>
          <NavLink to="/parent/paiements">Paiements</NavLink>
        </nav>
        <p style={{ marginTop: 30 }}>{user?.nom}</p>
        <button onClick={handleLogout}>Déconnexion</button>
      </aside>

      <main style={{ flex: 1, padding: 20 }}>
        <Outlet />
      </main>
    </div>
  )
}