import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function ConnexionPersonnel() {
  const { loginStaff } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erreur, setErreur] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      const user = await loginStaff(email, password)
      navigate(user.role === 'administrateur' ? '/admin' : '/' + user.role)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-carte">
        <h1>Espace personnel</h1>
        <p className="texte-doux">Comptables et administrateurs : connectez-vous.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        <ChampCode
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="btn btn-principal">Se connecter</button>
        </form>
        <p className="auth-pied">
          <Link to="/connexion">Retour à l'espace parent</Link>
        </p>
      </div>
    </div>
  )
}