import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { UserPlus, Eye, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import Banniere from '../components/Banniere'
import { classes } from '../data/exemples'

// Transforme 2016-05-14 en 14/05/2016
// Renvoie '' tant que la date n'est pas complète (évite « 02/05/0002 » pendant la frappe)
function formaterDate(date) {
  if (!date || date.length !== 10 || Number(date.slice(0, 4)) < 1900) return ''
  const [a, m, j] = date.split('-')
  return j + '/' + m + '/' + a
}

export default function AjouterEnfant() {
  const navigate = useNavigate()
  const [etape, setEtape] = useState(1)
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({
    nom: '', prenom: '', date_naissance: '', classe: '', statut: 'nouveau',
  })

  const initiales = ((form.prenom[0] || '') + (form.nom[0] || '')).toUpperCase() || '?'

  function modifier(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function suivant(e) {
    e.preventDefault()
    if (!form.nom || !form.prenom || !form.date_naissance || !form.classe) {
      setErreur('Veuillez remplir tous les champs obligatoires.')
      return
    }
    setErreur('')
    setEtape(2)
  }

  function confirmer() {
    console.log('Enfant à enregistrer :', form) // sera remplacé par l'appel à l'API
    navigate('/parent/enfants')
  }

  return (
    <div>
      <Banniere
        titre="Ajouter un enfant"
        sousTitre="Ajoutez facilement un enfant à votre compte."
        icone={<UserPlus size={28} />}
      />

      <div className="etapes">
        <div className={'etape ' + (etape === 1 ? 'etape-active' : '')}>
          <span className="etape-numero">1</span> Informations de l'enfant
        </div>
        <div className="etape-trait" />
        <div className={'etape ' + (etape === 2 ? 'etape-active' : '')}>
          <span className="etape-numero">2</span> Confirmation
        </div>
      </div>

      <div className="page-deux-colonnes">
        {etape === 1 ? (
          <form className="carte" onSubmit={suivant}>
            <h2 className="section-titre">Informations de l'enfant</h2>
            {erreur && <p className="message-erreur">{erreur}</p>}

            <div className="formulaire-grille">
              <label className="champ">
                Nom *
                <input name="nom" value={form.nom} onChange={modifier} />
              </label>
              <label className="champ">
                Prénom *
                <input name="prenom" value={form.prenom} onChange={modifier} />
              </label>
              <label className="champ">
                Date de naissance *
                <input type="date" name="date_naissance" value={form.date_naissance} onChange={modifier} />
              </label>
              <label className="champ">
                Classe *
                <select name="classe" value={form.classe} onChange={modifier}>
                  <option value="">Choisir une classe</option>
                  {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <div className="champ">
                <span>Statut *</span>
                <div className="choix">
                  <label>
                    <input type="radio" name="statut" value="nouveau" checked={form.statut === 'nouveau'} onChange={modifier} />
                    Nouvel élève
                  </label>
                  <label>
                    <input type="radio" name="statut" value="ancien" checked={form.statut === 'ancien'} onChange={modifier} />
                    Ancien élève
                  </label>
                </div>
              </div>
            </div>

            <div className="formulaire-actions">
              <Link to="/parent/enfants" className="btn btn-secondaire">
                <ArrowLeft size={16} /> Annuler
              </Link>
              <button type="submit" className="btn btn-principal">
                Suivant : Confirmation <ArrowRight size={16} />
              </button>
            </div>
          </form>
        ) : (
          <div className="carte">
            <h2 className="section-titre"><Check size={20} /> Vérifiez les informations</h2>
            <div className="liste-lignes">
              <div className="ligne"><span className="texte-doux">Nom</span><strong>{form.nom}</strong></div>
              <div className="ligne"><span className="texte-doux">Prénom</span><strong>{form.prenom}</strong></div>
              <div className="ligne"><span className="texte-doux">Date de naissance</span><strong>{formaterDate(form.date_naissance)}</strong></div>
              <div className="ligne"><span className="texte-doux">Classe</span><strong>{form.classe}</strong></div>
              <div className="ligne"><span className="texte-doux">Statut</span><strong>{form.statut === 'nouveau' ? 'Nouvel élève' : 'Ancien élève'}</strong></div>
            </div>

            <div className="formulaire-actions">
              <button type="button" className="btn btn-secondaire" onClick={() => setEtape(1)}>
                <ArrowLeft size={16} /> Modifier
              </button>
              <button type="button" className="btn btn-principal" onClick={confirmer}>
                <Check size={16} /> Confirmer l'ajout
              </button>
            </div>
          </div>
        )}

        <div className="carte apercu">
          <h2 className="section-titre"><Eye size={20} /> Aperçu</h2>
          <div className="avatar avatar-grand">{initiales}</div>
          <strong>{form.prenom || 'Prénom'} {form.nom || 'Nom'}</strong>
          {form.classe && <span className="badge badge-bleu">{form.classe}</span>}
          {formaterDate(form.date_naissance) && (
            <span className="texte-doux">Né(e) le : {formaterDate(form.date_naissance)}</span>
          )}
        </div>
      </div>
    </div>
  )
}