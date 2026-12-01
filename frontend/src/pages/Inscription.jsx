import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Inscription() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState('')

 const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur('')

    if (!/^[0-9]{8,10}$/.test(telephone)) {
      setErreur('Le téléphone doit contenir 8 à 10 chiffres.')
      return
    }
    if (!/^[0-9]{4,6}$/.test(code)) {
      setErreur('Le code doit contenir 4 à 6 chiffres.')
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
        <p className="texte-doux">Choisissez un code de 4 à 6 chiffres pour vous connecter.</p>
        <form onSubmit={handleSubmit}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <input
            type="text"
            placeholder="Nom complet"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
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
          <button type="submit" className="btn btn-principal">S'inscrire</button>
        </form>
        <p className="auth-pied">
          Déjà un compte ? <Link to="/connexion">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}