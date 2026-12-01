import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, School, Wallet , Settings, BarChart3, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const MENU = [
  { to: '/admin', libelle: 'Tableau de bord', icone: LayoutDashboard, end: true },
  { to: '/admin/utilisateurs', libelle: 'Utilisateurs', icone: Users },
  { to: '/admin/classes', libelle: 'Classes', icone: School },
  { to: '/admin/frais', libelle: 'Frais scolaires', icone: Wallet },
  { to: '/admin/parametres', libelle: 'Paramètres', icone: Settings },
  { to: '/admin/statistiques', libelle: 'Statistiques', icone: BarChart3 },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [ouvert, setOuvert] = useState(false)

  const initiales = (user?.nom || '?')
    .split(' ')
    .map((m) => m[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/connexion-personnel')
  }

  return (
    <div className="esp">
      {ouvert && <div className="esp-fond" onClick={() => setOuvert(false)} />}

      <aside className={'esp-menu ' + (ouvert ? 'esp-menu-ouvert' : '')}>
        <h2 className="esp-logo">EduGestion</h2>
        <nav className="esp-liens">
          {MENU.map((m) => {
            const Icone = m.icone
            return (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                className="esp-lien"
                onClick={() => setOuvert(false)}
              >
                <Icone size={18} /> {m.libelle}
              </NavLink>
            )
          })}
        </nav>
        <button className="esp-deco" onClick={handleLogout}>
          <LogOut size={16} /> Déconnexion
        </button>
      </aside>

      <div className="esp-principal">
        <header className="esp-haut">
          <div className="esp-haut-gauche">
            <button className="esp-burger" onClick={() => setOuvert(!ouvert)} aria-label="Menu">
              {ouvert ? <X size={22} /> : <Menu size={22} />}
            </button>
            <span>Espace administrateur</span>
          </div>
          <div className="esp-utilisateur">
            <span>{user?.nom}</span>
            <div className="esp-avatar">{initiales}</div>
          </div>
        </header>

        <main className="esp-contenu">
          <Outlet />
        </main>
      </div>
    </div>
  )
}