import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'
import AuthLayout from '../components/AuthLayout'

export default function Connexion() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [telephone, setTelephone] = useState('')
  const [code, setCode] = useState('') // c'est le mot de passe
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const user = await login(telephone, code)
      navigate('/' + user.role)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <AuthLayout
      titre="Connexion"
      accent="Parent"
      texte="Accédez facilement à votre espace pour suivre la scolarité de vos enfants."
    >
      <div className="auth-carte">
        <div className="auth-icone"><Users size={34} /></div>
        <h1>Connexion Parent</h1>
        <p className="texte-doux">Connectez-vous avec votre numéro de téléphone et votre mot de passe.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}

          <label className="auth-champ">
            <span>Numéro de téléphone</span>
            <input
              type="tel"
              placeholder="Exemple : 97000000"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
          </label>

          <label className="auth-champ">
            <span>Mot de passe</span>
            <ChampCode
              placeholder="Votre mot de passe"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>

          <button type="submit" disabled={chargement} className="btn btn-principal">
            {chargement ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="auth-pied">
          Pas encore de compte ? <Link to="/inscription">S'inscrire</Link>
        </p>
      </div>
    </AuthLayout>
  )
}