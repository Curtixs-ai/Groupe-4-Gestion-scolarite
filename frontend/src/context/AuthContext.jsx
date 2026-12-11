import { createContext, useContext, useState } from 'react'
import { parentsApi } from '../services/parents'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('user'))
      const token = localStorage.getItem('token')
      // anciennes sessions simulées : on les efface
      if (token === 'simule' || token === 'simulation-personnel') {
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

  // Connexion du personnel (comptable / administrateur) : vraie authentification via l'API
  const loginStaff = async (email, password) => {
    const res = await api.post('/personnel/login', { email, password })
    return saveSession(res.data)
  }

  const logout = () => {
    const estParent = user?.role === 'parent'
    const token = localStorage.getItem('token')
    if (estParent && token) parentsApi.logout(token).catch(() => {})
    if (!estParent && token) api.post('/personnel/logout', null, { headers: { Authorization: 'Bearer ' + token } }).catch(() => {})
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