import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Inscription() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [code, setCode] = useState('') // c'est le mot de passe
  const [erreur, setErreur] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')

    if (!/^[0-9]{8,10}$/.test(telephone)) {
      setErreur('Le numéro de téléphone doit contenir 8 à 10 chiffres (exemple : 97000000).')
      return
    }
    if (code.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }

    try {
      const user = await register(nom, telephone, code)
      navigate('/' + user.role)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-carte">
        <h1>Créer un compte</h1>
        <p className="texte-doux">Remplissez les trois champs pour créer votre espace parent.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}

          <label className="auth-champ">
            <span>Nom complet</span>
            <input
              type="text"
              placeholder="Exemple : Komlan Yao"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </label>

          <label className="auth-champ">
            <span>Numéro de téléphone</span>
            <input
              type="tel"
              placeholder="Exemple : 97000000"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
            <small className="auth-aide">8 à 10 chiffres, sans espace.</small>
          </label>

          <label className="auth-champ">
            <span>Mot de passe</span>
            <ChampCode
              placeholder="Au moins 6 caractères"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <small className="auth-aide">
              Au moins 6 caractères, lettres et/ou chiffres. Retenez-le : il vous servira à vous connecter.
            </small>
          </label>

          <button type="submit" className="btn btn-principal">S'inscrire</button>
        </form>
        <p className="auth-pied">
          Déjà un compte ? <Link to="/connexion">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}