import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ComptableLayout() {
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
        <NavLink to="/comptable" end>Tableau de bord</NavLink>
        <NavLink to="/comptable/paiements">Paiements</NavLink>
        <NavLink to="/comptable/frais">Frais</NavLink>
        <NavLink to="/comptable/tranches">Tranches</NavLink>
        <NavLink to="/comptable/remboursements">Remboursements</NavLink>
        <NavLink to="/comptable/rappels">Rappels</NavLink>
        <NavLink to="/comptable/statistiques">Statistiques</NavLink>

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