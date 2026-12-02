import { useEffect, useState } from 'react'
import { RefreshCw, Check } from 'lucide-react'
import Banniere from '../components/Banniere'
import { parentsApi } from '../services/parents'

export default function Reinscription() {
  const [enfants, setEnfants] = useState([])
  const [classes, setClasses] = useState([])
  const [enfantId, setEnfantId] = useState('')
  const [classeId, setClasseId] = useState('')
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    Promise.all([parentsApi.enfants(), parentsApi.classes()])
      .then(([e, c]) => { setEnfants(e.data); setClasses(c.data) })
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de charger les informations.'))
      .finally(() => setChargement(false))
  }, [])

  const enfant = enfants.find((e) => String(e.id) === enfantId)
  const classe = classes.find((c) => String(c.id) === classeId)

  async function confirmer(e) {
    e.preventDefault(); setErreur(''); setSucces('')
    if (!enfant || !classeId) { setErreur('Choisissez un enfant et sa classe pour la nouvelle année.'); return }
    setEnvoi(true)
    try {
      const { data } = await parentsApi.reinscrire(enfant.id, { classe_id: Number(classeId) })
      setSucces(`${data.message} Matricule : ${data.enfant.matricule}`)
      setEnfants((prev) => prev.map((item) => item.id === enfant.id ? data.enfant : item))
      setEnfantId(''); setClasseId('')
    } catch (err) { setErreur(err.response?.data?.message || Object.values(err.response?.data?.errors || {}).flat()[0] || 'La réinscription a échoué.') }
    finally { setEnvoi(false) }
  }

  return <div>
    <Banniere titre="Réinscription" sousTitre="Réinscrivez un ancien élève pour l'année scolaire courante." icone={<RefreshCw size={28} />} />
    {chargement ? <p className="texte-doux">Chargement...</p> : <div className="page-deux-colonnes">
      <form className="carte" onSubmit={confirmer}>
        <h2 className="section-titre">Nouvelle inscription</h2>
        {erreur && <p className="message-erreur">{erreur}</p>}{succes && <p className="message-succes">{succes}</p>}
        <div className="formulaire-grille">
          <label className="champ">Enfant *<select value={enfantId} onChange={(e) => { setEnfantId(e.target.value); setClasseId(''); setErreur(''); setSucces('') }} required><option value="">Choisir un enfant</option>{enfants.map((e) => <option key={e.id} value={e.id}>{e.prenom} {e.nom} ({e.classe || 'classe inconnue'})</option>)}</select></label>
          <label className="champ">Classe de la nouvelle année *<select value={classeId} onChange={(e) => setClasseId(e.target.value)} required><option value="">Choisir une classe</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.cycle} — {c.libelle}</option>)}</select></label>
        </div>
        <div className="formulaire-actions"><span /><button type="submit" disabled={envoi || !enfantId || !classeId} className="btn btn-principal"><Check size={16} /> {envoi ? 'Enregistrement...' : 'Confirmer la réinscription'}</button></div>
      </form>
      <div className="carte apercu"><h2 className="section-titre">Récapitulatif</h2>{enfant ? <><strong>{enfant.prenom} {enfant.nom}</strong><span className="texte-doux">Classe actuelle : {enfant.classe || '—'}</span><span className="badge badge-bleu">Nouvelle classe : {classe?.libelle || '—'}</span><span className="texte-doux">Le statut de cette nouvelle inscription sera « ancien ».</span></> : <span className="texte-doux">Sélectionnez un enfant pour voir le récapitulatif.</span>}</div>
    </div>}
  </div>
}
