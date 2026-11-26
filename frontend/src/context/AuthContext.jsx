import { createContext, useContext, useState } from 'react'
import api from '../services/api'

// true = pas de backend : les comptes sont gardés dans le navigateur.
// Passer à false quand l'API Laravel est prête.
const SIMULATION = true

// Comptes du personnel simulés
const PERSONNEL = [
  { email: 'comptable@edugestion.bj', password: 'comptable123', nom: 'Comptable', role: 'comptable' },
  { email: 'admin@edugestion.bj', password: 'admin123', nom: 'Administrateur', role: 'administrateur' },
]

function lire(cle, defaut) {
  try {
    return JSON.parse(localStorage.getItem(cle)) ?? defaut
  } catch {
    return defaut
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })

  const saveSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
  }

  // Connexion du parent : téléphone + code
  const login = async (telephone, code) => {
    if (SIMULATION) {
      const p = lire('parents', []).find((x) => x.telephone === telephone && x.code === code)
      if (!p) throw new Error('Téléphone ou code incorrect.')
      const data = { token: 'simule', user: { nom: p.nom, telephone: p.telephone, role: 'parent' } }
      saveSession(data)
      return data.user
    }
    const res = await api.post('/login', { telephone, mot_de_passe: code })
    saveSession(res.data)
    return res.data.user
  }

  // Inscription du parent : nom, téléphone, code
  const register = async (nom, telephone, code) => {
    if (SIMULATION) {
      const parents = lire('parents', [])
      if (parents.some((x) => x.telephone === telephone)) {
        throw new Error('Ce numéro est déjà inscrit.')
      }
      parents.push({ nom, telephone, code })
      localStorage.setItem('parents', JSON.stringify(parents))
      const data = { token: 'simule', user: { nom, telephone, role: 'parent' } }
      saveSession(data)
      return data.user
    }
    const res = await api.post('/register', { nom, telephone, mot_de_passe: code })
    saveSession(res.data)
    return res.data.user
  }

  // Connexion du comptable ou de l'administrateur : email + mot de passe
  const loginStaff = async (email, password) => {
    if (SIMULATION) {
      const s = PERSONNEL.find((x) => x.email === email && x.password === password)
      if (!s) throw new Error('Email ou mot de passe incorrect.')
      const data = { token: 'simule', user: { nom: s.nom, email: s.email, role: s.role } }
      saveSession(data)
      return data.user
    }
    const res = await api.post('/login-personnel', { email, mot_de_passe: password })
    saveSession(res.data)
    return res.data.user
  }
  const logout = () => {
    if (!SIMULATION) api.post('/logout').catch(() => {})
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
export function useAuth() {
  return useContext(AuthContext)
}