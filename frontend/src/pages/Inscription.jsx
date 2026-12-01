import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Inscription() {
  const { register, verifyRegistration } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '' })
  const [code, setCode] = useState('')
  const [codeDemo, setCodeDemo] = useState('')
  const [etape, setEtape] = useState(1)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const modifier = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const creerCompte = async (e) => {
    e.preventDefault(); setErreur(''); setChargement(true)
    if (!/^[0-9]{8,10}$/.test(form.telephone)) { setErreur('Le téléphone doit contenir 8 à 10 chiffres.'); setChargement(false); return }
    try {
      const result = await register(form.nom, form.prenom, form.telephone, form.email)
      setCodeDemo(result.code_confirmation || '')
      setEtape(2)
    } catch (err) { setErreur(err.response?.data?.message || err.message) }
    finally { setChargement(false) }
  }

  const confirmer = async (e) => {
    e.preventDefault(); setErreur(''); setChargement(true)
    try { const user = await verifyRegistration(form.telephone, code); navigate('/' + user.role) }
    catch (err) { setErreur(err.response?.data?.message || err.message) }
    finally { setChargement(false) }
  }

  return (
    <div className="auth-page"><div className="auth-carte">
      <h1>Créer un compte parent</h1>
      {etape === 1 ? <>
        <p className="texte-doux">Renseignez vos informations pour créer votre compte.</p>
        <form onSubmit={creerCompte}>
          {erreur && <p className="message-erreur">{erreur}</p>}
          <input name="nom" placeholder="Nom" value={form.nom} onChange={modifier} required />
          <input name="prenom" placeholder="Prénom" value={form.prenom} onChange={modifier} required />
          <input name="telephone" type="tel" placeholder="Numéro de téléphone" value={form.telephone} onChange={modifier} required />
          <input name="email" type="email" placeholder="E-mail (facultatif)" value={form.email} onChange={modifier} />
          <button disabled={chargement} type="submit" className="btn btn-principal">{chargement ? 'Création...' : 'Créer mon compte'}</button>
        </form>
      </> : <>
        <p className="texte-doux">Saisissez le code de confirmation à 6 chiffres.</p>
        {codeDemo && <p className="message-succes">Code de démonstration : <strong>{codeDemo}</strong></p>}
        {erreur && <p className="message-erreur">{erreur}</p>}
        <form onSubmit={confirmer}>
          <ChampCode placeholder="Code de confirmation" value={code} onChange={(e) => setCode(e.target.value)} />
          <button disabled={chargement} type="submit" className="btn btn-principal">{chargement ? 'Vérification...' : 'Confirmer mon téléphone'}</button>
        </form>
      </>}
      <p className="auth-pied">Déjà un compte ? <Link to="/connexion">Se connecter</Link></p>
    </div></div>
  )
}
