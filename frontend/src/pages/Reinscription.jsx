import { useState } from 'react'
import { RefreshCw, Check } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, classes } from '../data/exemples'

// Renvoie la classe qui suit celle de l'enfant (ou la même si c'est la dernière)
function classeSuivante(classe) {
  // On enlève la lettre de section : « 6ème A » devient « 6ème »
  const base = classe.replace(/ [A-Z]$/, '')
  const i = classes.indexOf(base)
  if (i === -1 || i === classes.length - 1) return base
  return classes[i + 1]
}

export default function Reinscription() {
  const [enfantId, setEnfantId] = useState('')
  const [nouvelleClasse, setNouvelleClasse] = useState('')
  const [envoyees, setEnvoyees] = useState([])
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  const enfant = enfants.find((e) => e.id === Number(enfantId))

  function choisirEnfant(e) {
    const id = e.target.value
    setEnfantId(id)
    setSucces('')
    setErreur('')
    const choisi = enfants.find((x) => x.id === Number(id))
    // On propose automatiquement la classe suivante
    setNouvelleClasse(choisi ? classeSuivante(choisi.classe) : '')
  }

  function confirmer(e) {
    e.preventDefault()
    if (!enfant || !nouvelleClasse) {
      setErreur('Choisissez un enfant et la classe de la nouvelle année.')
      return
    }
    if (envoyees.some((r) => r.enfant_id === enfant.id)) {
      setErreur('Une réinscription a déjà été envoyée pour cet enfant.')
      return
    }
    setEnvoyees([
      ...envoyees,
      { enfant_id: enfant.id, nom: enfant.prenom + ' ' + enfant.nom, ancienne: enfant.classe, nouvelle: nouvelleClasse },
    ])
    setSucces('La réinscription de ' + enfant.prenom + ' en ' + nouvelleClasse + ' a été enregistrée.')
    setEnfantId('')
    setNouvelleClasse('')
    setErreur('')
  }

  return (
    <div>
      <Banniere
        titre="Réinscription"
        sousTitre="Réinscrivez votre enfant pour la nouvelle année scolaire."
        icone={<RefreshCw size={28} />}
      />

      <div className="page-deux-colonnes">
        <form className="carte" onSubmit={confirmer}>
          <h2 className="section-titre">Nouvelle année scolaire</h2>
          {erreur && <p className="message-erreur">{erreur}</p>}
          {succes && <p className="message-succes">{succes}</p>}

          <div className="formulaire-grille">
            <label className="champ">
              Enfant *
              <select value={enfantId} onChange={choisirEnfant}>
                <option value="">Choisir un enfant</option>
                {enfants.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.prenom} {e.nom} ({e.classe})
                  </option>
                ))}
              </select>
            </label>
            <label className="champ">
              Classe de la nouvelle année *
              <select value={nouvelleClasse} onChange={(e) => setNouvelleClasse(e.target.value)}>
                <option value="">Choisir une classe</option>
                {classes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <div className="formulaire-actions">
            <span />
            <button type="submit" className="btn btn-principal">
              <Check size={16} /> Confirmer la réinscription
            </button>
          </div>
        </form>

        <div className="carte apercu">
          <h2 className="section-titre">Récapitulatif</h2>
          {enfant ? (
            <>
              <strong>{enfant.prenom} {enfant.nom}</strong>
              <span className="texte-doux">Classe actuelle : {enfant.classe}</span>
              <span className="badge badge-bleu">Nouvelle classe : {nouvelleClasse || '—'}</span>
            </>
          ) : (
            <span className="texte-doux">Sélectionnez un enfant pour voir le récapitulatif.</span>
          )}
        </div>
      </div>

      {envoyees.length > 0 && (
        <div className="carte">
          <h2 className="section-titre">Réinscriptions envoyées</h2>
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr><th>Enfant</th><th>Ancienne classe</th><th>Nouvelle classe</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {envoyees.map((r) => (
                  <tr key={r.enfant_id}>
                    <td>{r.nom}</td>
                    <td>{r.ancienne}</td>
                    <td>{r.nouvelle}</td>
                    <td><span className="hist-statut hist-statut-en_attente">En attente</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}