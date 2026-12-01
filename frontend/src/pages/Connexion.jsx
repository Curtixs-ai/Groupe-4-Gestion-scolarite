import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ChampCode from '../components/ChampCode'

export default function Connexion() {
  const { login, requestLoginCode } = useAuth()
  const navigate = useNavigate()
  const [telephone, setTelephone] = useState('')
  const [code, setCode] = useState('')
  const [codeDemo, setCodeDemo] = useState('')
  const [codeEnvoye, setCodeEnvoye] = useState(false)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const demanderCode = async () => {
    setErreur(''); setChargement(true)
    if (!/^[0-9]{8,10}$/.test(telephone)) { setErreur('Le téléphone doit contenir 8 à 10 chiffres.'); setChargement(false); return }
    try {
      const result = await requestLoginCode(telephone)
      setCode('')
      setCodeDemo(result.code_confirmation || '')
      setCodeEnvoye(true)
    } catch (err) { setErreur(err.response?.data?.message || err.message) }
    finally { setChargement(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setErreur(''); setChargement(true)
    try { const user = await login(telephone, code); navigate('/' + user.role) }
    catch (err) { setErreur(err.response?.data?.message || err.message) }
    finally { setChargement(false) }
  }

  return <div className="auth-page"><div className="auth-carte">
    <h1>Espace parent</h1>
    <p className="texte-doux">Connectez-vous avec votre téléphone et un code de confirmation.</p>
    {erreur && <p className="message-erreur">{erreur}</p>}
    <form onSubmit={handleSubmit}>
      <input type="tel" placeholder="Numéro de téléphone" value={telephone} onChange={(e) => { setTelephone(e.target.value); setCode(''); setCodeEnvoye(false); setCodeDemo('') }} required />
      {!codeEnvoye ? <button type="button" disabled={chargement} onClick={demanderCode} className="btn btn-principal">{chargement ? 'Envoi...' : 'Recevoir un code'}</button> : <>
        {codeDemo && <p className="message-succes">Code de démonstration : <strong>{codeDemo}</strong></p>}
        <ChampCode placeholder="Code de confirmation" value={code} onChange={(e) => setCode(e.target.value)} />
        <button disabled={chargement} type="submit" className="btn btn-principal">{chargement ? 'Connexion...' : 'Se connecter'}</button>
        <button type="button" className="btn btn-secondaire" onClick={demanderCode}>Renvoyer le code</button>
      </>}
    </form>
    <p className="auth-pied">Pas encore de compte ? <Link to="/inscription">S'inscrire</Link><br /><Link to="/connexion-personnel">Accès personnel (comptable / admin)</Link></p>
  </div></div>
}
