import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Menu, Bell, LayoutDashboard, Users, CreditCard, History,
  RefreshCw, Undo2, User, LogOut, GraduationCap,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const liens = [
  { to: '/parent', texte: 'Tableau de bord', icone: LayoutDashboard, fin: true },
  { to: '/parent/enfants', texte: 'Mes enfants', icone: Users },
  { to: '/parent/paiements', texte: 'Mes paiements', icone: CreditCard },
  { to: '/parent/historique', texte: 'Historique', icone: History },
  { to: '/parent/reinscription', texte: 'Réinscription', icone: RefreshCw },
  { to: '/parent/remboursements', texte: 'Remboursements', icone: Undo2 },
  { to: '/parent/notifications', texte: 'Notifications', icone: Bell },
  { to: '/parent/profil', texte: 'Mon profil', icone: User },
]

export default function ParentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [ouvert, setOuvert] = useState(false)

  const nom = user?.nom || 'Parent'
  const initiales = nom.split(' ').map((m) => m[0]).join('').slice(0, 2).toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/connexion')
  }

  return (
    <div className="lay-racine">
      <aside className={'lay-menu' + (ouvert ? ' lay-menu-ouvert' : '')}>
        <div className="lay-logo"><GraduationCap size={26} /> EduGestion</div>
        <nav>
          {liens.map(({ to, texte, icone: Icone, fin }) => (
            <NavLink
              key={to}
              to={to}
              end={fin}
              onClick={() => setOuvert(false)}
              className={({ isActive }) => 'lay-lien' + (isActive ? ' lay-lien-actif' : '')}
            >
              <Icone size={18} /> {texte}
            </NavLink>
          ))}
        </nav>
        <button className="lay-lien lay-deconnexion" onClick={handleLogout}>
          <LogOut size={18} /> Déconnexion
        </button>
      </aside>

      <div className="lay-droite">
        <header className="lay-haut">
          <button className="lay-burger" onClick={() => setOuvert(!ouvert)} aria-label="Menu">
            <Menu size={22} />
          </button>
          <span className="lay-espace">Espace parent</span>
          <div className="lay-utilisateur">
            <NavLink to="/parent/notifications" className="lay-cloche"><Bell size={20} /></NavLink>
            <div className="avatar">{initiales}</div>
            <span>{nom}</span>
          </div>
        </header>
        <main className="lay-contenu"><Outlet /></main>
      </div>
    </div>
  )
}