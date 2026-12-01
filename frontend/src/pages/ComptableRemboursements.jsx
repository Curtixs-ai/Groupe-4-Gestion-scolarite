import { Undo2 } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, transactions, demandes, montant } from '../data/exemples'
import { useEffect, useState } from 'react'
import api from '../services/api'

const LIBELLES = { en_attente: 'En attente', valide: 'Remboursé', refuse: 'Refusé' }

export default function ComptableRemboursements() {
  const [liste, setListe] = useState(demandes)
  const [choisie, setChoisie] = useState(null) // la demande en cours de traitement
  const [commentaire, setCommentaire] = useState('')
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')

    // En mode démo, le jeton "simule" n'est pas accepté par Laravel.
    if (!token || token === 'simule') return

    api.get('/remboursements')
      .then(({ data }) => {
        setListe(data.map((demande) => ({
          ...demande,
          reference: demande.reference ?? `REM-${demande.id}`,
          date: demande.created_at
            ? new Date(demande.created_at).toLocaleDateString('fr-FR')
            : '',
        })))
      })
      .catch(() => setErreur('Impossible de charger les demandes de remboursement.'))
  }, [])
    
  // Retrouve l'élève à partir de la transaction de la demande
  const nomEnfant = (d) => {
    const t = transactions.find((x) => x.id === d.transaction_id)
    const e = t ? enfants.find((x) => x.id === t.enfant_id) : null

    if (d.enfant_nom || d.enfant_prenom) {
        return `${d.enfant_prenom ?? ''} ${d.enfant_nom ?? ''}`.trim()
    }
    return e ? e.prenom + ' ' + e.nom : ''
  }


  const compter = (s) => liste.filter((d) => d.statut === s).length
  const totalRembourse = liste
    .filter((d) => d.statut === 'valide')
    .reduce((somme, d) => somme + d.montant, 0)

  function ouvrir(d) {
    setChoisie(d)
    setCommentaire('')
    setErreur('')
    setMessage('')
  }

  async function decider(decision) {
  if (decision === 'refuse' && !commentaire.trim()) {
    setErreur('Indiquez la raison du refus.')
    return
  }

  const messageSucces =
    'La demande ' + choisie.reference + ' a été ' +
    (decision === 'valide' ? 'acceptée.' : 'refusée.')

  // En démo, on modifie seulement les données affichées dans React.
  if (localStorage.getItem('token') === 'simule') {
    setListe((courante) =>
      courante.map((d) =>
        d.id === choisie.id
          ? { ...d, statut: decision, commentaire }
          : d
      )
    )
    setMessage(messageSucces)
    setChoisie(null)
    setErreur('')
    return
  }

  try {
    const url = decision === 'valide'
      ? `/remboursements/${choisie.id}/valider`
      : `/remboursements/${choisie.id}/refuser`

    const donnees = decision === 'refuse'
      ? { motif_refus: commentaire.trim() }
      : {}

    const reponse = await api.post(url, donnees)
    const remboursementMisAJour = reponse.data.remboursement

    setListe((courante) =>
      courante.map((d) =>
        d.id === choisie.id
          ? { ...d, ...remboursementMisAJour }
          : d
      )
    )
    setMessage(messageSucces)
    setChoisie(null)
    setErreur('')
  } catch (erreurApi) {
    setErreur(
      erreurApi.response?.data?.message ??
      'Impossible de traiter cette demande.'
    )
  }
}

  return (
    <div>
      <Banniere
        titre="Remboursements"
        sousTitre="Examinez les demandes des parents et décidez."
        icone={<Undo2 size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>À traiter</span><strong>{compter('en_attente')}</strong></div>
        <div className="hist-stat"><span>Remboursées</span><strong>{compter('valide')}</strong></div>
        <div className="hist-stat"><span>Refusées</span><strong>{compter('refuse')}</strong></div>
        <div className="hist-stat"><span>Total remboursé</span><strong>{montant(totalRembourse)}</strong></div>
      </div>

      {message && <p className="message-succes">{message}</p>}

      {choisie && (
        <div className="carte">
          <h2 className="section-titre">Traiter la demande {choisie.reference}</h2>
          {erreur && <p className="message-erreur">{erreur}</p>}

          <div className="liste-lignes">
            <div className="ligne"><span className="texte-doux">Élève</span><strong>{nomEnfant(choisie)}</strong></div>
            <div className="ligne"><span className="texte-doux">Motif</span><strong>{choisie.motif}</strong></div>
            <div className="ligne"><span className="texte-doux">Montant</span><strong>{montant(choisie.montant)}</strong></div>
            {choisie.description && (
              <div className="ligne"><span className="texte-doux">Description</span><strong>{choisie.description}</strong></div>
            )}
          </div>

          <label className="champ">
            Commentaire (obligatoire en cas de refus)
            <input
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              placeholder="Expliquez votre décision"
            />
          </label>

          <div className="formulaire-actions">
            <button className="btn btn-secondaire" onClick={() => setChoisie(null)}>Annuler</button>
            <div className="actions-ligne">
              <button className="btn btn-secondaire" onClick={() => decider('refuse')}>Refuser</button>
              <button className="btn btn-principal" onClick={() => decider('valide')}>
                Accepter le remboursement
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="carte">
        <h2 className="section-titre">Demandes de remboursement</h2>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Date</th>
                <th>Élève</th>
                <th>Motif</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {liste.map((d) => (
                <tr key={d.id}>
                  <td>{d.reference}</td>
                  <td>{d.date}</td>
                  <td>{nomEnfant(d)}</td>
                  <td>{d.motif}</td>
                  <td>{montant(d.montant)}</td>
                  <td>
                    <span className={'hist-statut hist-statut-' + d.statut}>{LIBELLES[d.statut]}</span>
                  </td>
                  <td>
                    {d.statut === 'en_attente' ? (
                      <button className="btn btn-principal" onClick={() => ouvrir(d)}>Traiter</button>
                    ) : (
                      <span className="texte-doux">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}