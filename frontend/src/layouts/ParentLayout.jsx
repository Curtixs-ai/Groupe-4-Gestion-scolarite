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
    <div className="layout">
      <aside className="menu">
        <h2>EduGestion</h2>
        <NavLink to="/parent" end>Tableau de bord</NavLink>
        <NavLink to="/parent/enfants">Mes enfants</NavLink>
        <NavLink to="/parent/paiements">Mes paiements</NavLink>
        <NavLink to="/parent/remboursements">Remboursements</NavLink>
        <NavLink to="/parent/notifications">Notifications</NavLink>
        <NavLink to="/parent/profil">Mon profil</NavLink>

        <div className="bas">
          <p>{user?.nom}</p>
          <button onClick={handleLogout}>Déconnexion</button>
        </div>
      </aside>

      <main className="contenu">
        <Outlet />
      </main>
    </div>
  )
}