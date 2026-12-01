import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Connexion() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [telephone, setTelephone] = useState('')
  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      const user = await login(telephone, code)
      navigate('/' + user.role)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-carte">
        <h1>Espace parent</h1>
        <p className="texte-doux">Connectez-vous avec votre téléphone et votre code.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <input
            type="tel"
            placeholder="Numéro de téléphone"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            required
          />
         <ChampCode
            placeholder="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="submit" className="btn btn-principal">Se connecter</button>
        </form>
        <p className="auth-pied">
          Pas encore de compte ? <Link to="/inscription">S'inscrire</Link><br />
          <Link to="/connexion-personnel">Accès personnel (comptable / admin)</Link>
        </p>
      </div>
    </div>
  ) 
}