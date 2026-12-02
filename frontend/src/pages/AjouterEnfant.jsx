import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { UserPlus, Eye, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Banniere from '../components/Banniere'
import { parentsApi } from '../services/parents'

function formaterDate(date) {
  if (!date || date.length !== 10) return ''
  const [a, m, j] = date.split('-')
  return `${j}/${m}/${a}`
}

export default function AjouterEnfant() {
  const navigate = useNavigate()
  const [etape, setEtape] = useState(1)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)
  const [classes, setClasses] = useState([])
  const [form, setForm] = useState({ nom: '', prenom: '', date_naissance: '', cycle: '', classe: '', statut: 'nouveau', sexe: '' })

  useEffect(() => {
    parentsApi.classes().then(({ data }) => setClasses(data)).catch((err) => setErreur(err.response?.data?.message || 'Impossible de charger les classes.'))
  }, [])

  const cycles = useMemo(() => [...new Set(classes.map((c) => c.cycle))], [classes])
  const classesDuCycle = classes.filter((c) => c.cycle === form.cycle)
  const classeChoisie = classes.find((c) => String(c.id) === form.classe)
  const initiales = ((form.prenom[0] || '') + (form.nom[0] || '')).toUpperCase() || '?'

  function modifier(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value, ...(name === 'cycle' ? { classe: '' } : {}) }))
  }

  function suivant(e) {
    e.preventDefault()
    if (!form.nom.trim() || !form.prenom.trim() || !form.date_naissance || !form.classe) {
      setErreur('Veuillez remplir tous les champs obligatoires.')
      return
    }
    if (new Date(form.date_naissance) >= new Date(new Date().toDateString())) {
      setErreur('La date de naissance doit être antérieure à aujourd’hui.')
      return
    }
    setErreur(''); setEtape(2)
  }

  async function confirmer() {
    setErreur(''); setChargement(true)
    try {
      const { data } = await parentsApi.ajouterEnfant({
        nom: form.nom.trim(), prenom: form.prenom.trim(), date_naissance: form.date_naissance,
        classe_id: Number(form.classe), statut: form.statut, sexe: form.sexe || null,
      })
      navigate(`/parent/enfants/${data.enfant.id}`, { state: { message: data.message } })
    } catch (err) {
      setErreur(err.response?.data?.message || Object.values(err.response?.data?.errors || {}).flat()[0] || 'Impossible d’ajouter cet enfant.')
    } finally { setChargement(false) }
  }

  return <div>
    <Banniere titre="Ajouter un enfant" sousTitre="Ajoutez un enfant à votre compte parent." icone={<UserPlus size={28} />} />
    <div className="etapes">
      <div className={'etape ' + (etape === 1 ? 'etape-active' : '')}><span className="etape-numero">1</span> Informations de l'enfant</div>
      <div className="etape-trait" />
      <div className={'etape ' + (etape === 2 ? 'etape-active' : '')}><span className="etape-numero">2</span> Confirmation</div>
    </div>
    <div className="page-deux-colonnes">
      {etape === 1 ? <form className="carte" onSubmit={suivant}>
        <h2 className="section-titre">Informations de l'enfant</h2>
        {erreur && <p className="message-erreur">{erreur}</p>}
        <div className="formulaire-grille">
          <label className="champ">Nom *<input name="nom" value={form.nom} onChange={modifier} required /></label>
          <label className="champ">Prénom *<input name="prenom" value={form.prenom} onChange={modifier} required /></label>
          <label className="champ">Date de naissance *<input type="date" name="date_naissance" value={form.date_naissance} onChange={modifier} max={new Date().toISOString().slice(0, 10)} required /></label>
          <label className="champ">Cycle *<select name="cycle" value={form.cycle} onChange={modifier} required><option value="">Choisir un cycle</option>{cycles.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="champ">Classe *<select name="classe" value={form.classe} onChange={modifier} disabled={!form.cycle} required><option value="">Choisir une classe</option>{classesDuCycle.map((c) => <option key={c.id} value={c.id}>{c.libelle}</option>)}</select></label>
          <label className="champ">Sexe (facultatif)<select name="sexe" value={form.sexe} onChange={modifier}><option value="">Non renseigné</option><option value="garcon">Garçon</option><option value="fille">Fille</option></select></label>
          <div className="champ"><span>Statut *</span><div className="choix">
            <label><input type="radio" name="statut" value="nouveau" checked={form.statut === 'nouveau'} onChange={modifier} /> Nouvel élève</label>
            <label><input type="radio" name="statut" value="ancien" checked={form.statut === 'ancien'} onChange={modifier} /> Ancien élève</label>
          </div></div>
        </div>
        <div className="formulaire-actions"><Link to="/parent/enfants" className="btn btn-secondaire"><ArrowLeft size={16} /> Annuler</Link><button type="submit" className="btn btn-principal">Suivant : Confirmation <ArrowRight size={16} /></button></div>
      </form> : <div className="carte">
        <h2 className="section-titre"><Check size={20} /> Vérifiez les informations</h2>
        {erreur && <p className="message-erreur">{erreur}</p>}
        <div className="liste-lignes">
          <div className="ligne"><span className="texte-doux">Nom</span><strong>{form.nom}</strong></div>
          <div className="ligne"><span className="texte-doux">Prénom</span><strong>{form.prenom}</strong></div>
          <div className="ligne"><span className="texte-doux">Date de naissance</span><strong>{formaterDate(form.date_naissance)}</strong></div>
          <div className="ligne"><span className="texte-doux">Cycle</span><strong>{form.cycle}</strong></div>
          <div className="ligne"><span className="texte-doux">Classe</span><strong>{classeChoisie?.libelle}</strong></div>
          <div className="ligne"><span className="texte-doux">Statut</span><strong>{form.statut === 'nouveau' ? 'Nouvel élève' : 'Ancien élève'}</strong></div>
        </div>
        <div className="formulaire-actions"><button type="button" className="btn btn-secondaire" onClick={() => setEtape(1)}><ArrowLeft size={16} /> Modifier</button><button disabled={chargement} type="button" className="btn btn-principal" onClick={confirmer}><Check size={16} /> {chargement ? 'Enregistrement...' : "Confirmer l'ajout"}</button></div>
      </div>}
      <div className="carte apercu"><h2 className="section-titre"><Eye size={20} /> Aperçu</h2><div className="avatar avatar-grand">{initiales}</div><strong>{form.prenom || 'Prénom'} {form.nom || 'Nom'}</strong>{classeChoisie && <span className="badge badge-bleu">{classeChoisie.libelle}</span>}{formaterDate(form.date_naissance) && <span className="texte-doux">Né(e) le : {formaterDate(form.date_naissance)}</span>}</div>
    </div>
  </div>
}
