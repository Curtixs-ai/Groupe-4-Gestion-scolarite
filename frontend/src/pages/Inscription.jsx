import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'
import AuthLayout from '../components/AuthLayout'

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
    <AuthLayout
      titre="Créer un compte"
      accent="Parent"
      texte="Inscrivez-vous pour suivre la scolarité, les paiements et les notifications de vos enfants."
    >
      <div className="auth-carte">
        <div className="auth-icone"><UserPlus size={32} /></div>
        <h1>Créer un compte parent</h1>
        <p className="texte-doux">Renseignez vos informations pour créer votre compte.</p>
        <form onSubmit={creerCompte}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <label className="auth-champ">
            <span>Nom</span>
            <input name="nom" placeholder="Votre nom" value={form.nom} onChange={modifier} required />
          </label>
          <label className="auth-champ">
            <span>Prénom</span>
            <input name="prenom" placeholder="Votre prénom" value={form.prenom} onChange={modifier} required />
          </label>
          <label className="auth-champ">
            <span>Numéro de téléphone</span>
            <input name="telephone" type="tel" placeholder="Exemple : 97000000" value={form.telephone} onChange={modifier} required />
          </label>
          <label className="auth-champ">
            <span>E-mail (facultatif)</span>
            <input name="email" type="email" placeholder="Votre e-mail" value={form.email} onChange={modifier} />
          </label>
          <label className="auth-champ">
            <span>Mot de passe</span>
            <ChampCode placeholder="6 caractères minimum" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <button disabled={chargement} type="submit" className="btn btn-principal">{chargement ? 'Création...' : 'Créer mon compte'}</button>
        </form>
        <p className="auth-pied">Déjà un compte ? <Link to="/connexion">Se connecter</Link></p>
      </div>
    </AuthLayout>
  )
}