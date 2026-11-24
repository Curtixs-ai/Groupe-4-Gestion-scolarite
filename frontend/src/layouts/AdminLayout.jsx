import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminLayout() {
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
        <NavLink to="/admin" end>Tableau de bord</NavLink>
        <NavLink to="/admin/utilisateurs">Utilisateurs</NavLink>
        <NavLink to="/admin/classes">Classes</NavLink>
        <NavLink to="/admin/parametres">Paramètres</NavLink>
        <NavLink to="/admin/statistiques">Statistiques</NavLink>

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