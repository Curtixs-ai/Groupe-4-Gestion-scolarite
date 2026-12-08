import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'
import AuthLayout from '../components/AuthLayout'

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
    <AuthLayout
      variante="personnel"
      titre="Bienvenue sur"
      accent="EduGestion !"
      texte="Simplifiez la gestion de votre établissement scolaire."
    >
      <div className="auth-carte">
        <div className="auth-icone"><Lock size={32} /></div>
        <h1>Connexion</h1>
        <p className="texte-doux">Accédez à votre espace personnel.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <label className="auth-champ">
            <span>Adresse e-mail</span>
            <input
              type="email"
              placeholder="Votre adresse e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="auth-champ">
            <span>Mot de passe</span>
            <ChampCode
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button type="submit" className="btn btn-principal">Se connecter</button>
        </form>
      </div>
    </AuthLayout>
  )
}