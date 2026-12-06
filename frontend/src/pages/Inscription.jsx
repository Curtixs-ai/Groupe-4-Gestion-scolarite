import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Inscription() {
  const { register, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '' })
  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const modifier = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const creerCompte = async (e) => {
    e.preventDefault()
    setErreur('')
    if (!/^[0-9]{8,10}$/.test(form.telephone)) {
      setErreur('Le téléphone doit contenir 8 à 10 chiffres.')
      return
    }
    if (code.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    setChargement(true)
    try {
      await register(form.nom, form.prenom, form.telephone, form.email, code)
      const user = await login(form.telephone, code)
      navigate('/' + user.role)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="auth-page"><div className="auth-carte">
      <h1>Créer un compte parent</h1>
      <p className="texte-doux">Renseignez vos informations pour créer votre compte.</p>
      <form onSubmit={creerCompte}>
        {erreur && <p className="message-erreur">{erreur}</p>}
        <input name="nom" placeholder="Nom" value={form.nom} onChange={modifier} required />
        <input name="prenom" placeholder="Prénom" value={form.prenom} onChange={modifier} required />
        <input name="telephone" type="tel" placeholder="Numéro de téléphone" value={form.telephone} onChange={modifier} required />
        <input name="email" type="email" placeholder="E-mail (facultatif)" value={form.email} onChange={modifier} />
        <ChampCode placeholder="Mot de passe (6 caractères minimum)" value={code} onChange={(e) => setCode(e.target.value)} />
        <button disabled={chargement} type="submit" className="btn btn-principal">{chargement ? 'Création...' : 'Créer mon compte'}</button>
      </form>
      <p className="auth-pied">Déjà un compte ? <Link to="/connexion">Se connecter</Link></p>
    </div></div>
  )
}