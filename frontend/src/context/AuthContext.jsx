import { createContext, useContext, useState } from 'react'
import { parentsApi } from '../services/parents'

const PERSONNEL = [
  { email: 'comptable@edugestion.bj', password: 'comptable123', nom: 'Comptable', role: 'comptable' },
  { email: 'admin@edugestion.bj', password: 'admin123', nom: 'Administrateur', role: 'administrateur' },
]

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('user'))
      if (localStorage.getItem('token') === 'simule') {
        localStorage.removeItem('token'); localStorage.removeItem('user')
        return null
      }
      return saved
    } catch { return null }
  })

  const saveSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  // Crée le compte parent avec le mot de passe choisi. La connexion se fait ensuite avec login().
  const register = async (nom, prenom, telephone, email, password) => {
    const res = await parentsApi.register({ nom, prenom, telephone, email: email || null, password })
    return res.data
  }

  // Connexion parent : numéro de téléphone + mot de passe.
  const login = async (telephone, password) => {
    const res = await parentsApi.login(telephone, password)
    return saveSession(res.data)
  }

  // L'authentification du personnel reste gérée par la partie 1.
  const loginStaff = async (email, password) => {
    const staff = PERSONNEL.find((x) => x.email === email && x.password === password)
    if (!staff) throw new Error('Email ou mot de passe incorrect.')
    const data = { token: 'simulation-personnel', user: { nom: staff.nom, email: staff.email, role: staff.role } }
    return saveSession(data)
  }

  const logout = () => {
    const estParent = user?.role === 'parent'
    const token = localStorage.getItem('token')
    if (estParent && token) parentsApi.logout(token).catch(() => {})
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, loginStaff, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() { return useContext(AuthContext) }