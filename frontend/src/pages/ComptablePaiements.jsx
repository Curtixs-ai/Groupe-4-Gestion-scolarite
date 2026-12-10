import { useState } from 'react'
import { CreditCard } from 'lucide-react'
import Banniere from '../components/Banniere'
import SuiviFraisGeneraux from './SuiviFraisGeneraux'
import { enfants, transactions, montant } from '../data/exemples'

const LIBELLES = { valide: 'Réussi', en_attente: 'En attente', echoue: 'Échoué' }

export default function ComptablePaiements() {
  const [liste, setListe] = useState(transactions)
  const [statut, setStatut] = useState('tous')
  const [recherche, setRecherche] = useState('')
  const [message, setMessage] = useState('')
  const [onglet, setOnglet] = useState('paiements')

  const nomEnfant = (id) => {
    const e = enfants.find((x) => x.id === id)
    return e ? e.prenom + ' ' + e.nom : ''
  }

  const compter = (s) => liste.filter((t) => t.statut === s).length
  const totalReussi = liste
    .filter((t) => t.statut === 'valide')
    .reduce((somme, t) => somme + t.montant, 0)

  // On garde les paiements qui correspondent au statut ET à la recherche
  const mot = recherche.toLowerCase()
  const affichees = liste.filter(
    (t) =>
      (statut === 'tous' || t.statut === statut) &&
      (t.reference.toLowerCase().includes(mot) || nomEnfant(t.enfant_id).toLowerCase().includes(mot))
  )

  function changerStatut(t, nouveau) {
    setListe(liste.map((x) => (x.id === t.id ? { ...x, statut: nouveau } : x)))
    setMessage(
      'Le paiement ' + t.reference + ' a été ' + (nouveau === 'valide' ? 'validé.' : 'rejeté.')
    )
  }

  return (
    <div>
      <Banniere
        titre="Paiements"
        sousTitre="Suivez et contrôlez tous les paiements des parents."
        icone={<CreditCard size={28} />}
      />

      <div className="actions-ligne" style={{ marginBottom: 16 }}>
        <button className={'btn ' + (onglet === 'paiements' ? 'btn-principal' : 'btn-secondaire')} onClick={() => setOnglet('paiements')}>
          Paiements
        </button>
        <button className={'btn ' + (onglet === 'frais' ? 'btn-principal' : 'btn-secondaire')} onClick={() => setOnglet('frais')}>
          Frais généraux
        </button>
      </div>

      {onglet === 'frais' ? (
        <SuiviFraisGeneraux />
      ) : (
      <>
      <div className="hist-stats">
        <div className="hist-stat"><span>Total encaissé</span><strong>{montant(totalReussi)}</strong></div>
        <div className="hist-stat"><span>Réussis</span><strong>{compter('valide')}</strong></div>
        <div className="hist-stat"><span>En attente</span><strong>{compter('en_attente')}</strong></div>
        <div className="hist-stat"><span>Échoués</span><strong>{compter('echoue')}</strong></div>
      </div>

      <div className="carte">
        {message && <p className="message-succes">{message}</p>}

        <div className="hist-filtres">
          <input
            placeholder="Rechercher une référence ou un élève"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="tous">Tous les statuts</option>
            <option value="valide">Réussi</option>
            <option value="en_attente">En attente</option>
            <option value="echoue">Échoué</option>
          </select>
        </div>

        {affichees.length === 0 ? (
          <p className="texte-doux">Aucun paiement ne correspond à votre recherche.</p>
        ) : (
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Date</th>
                  <th>Élève</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {affichees.map((t) => (
                  <tr key={t.id}>
                    <td>{t.reference}</td>
                    <td>{t.date || '—'}</td>
                    <td>{nomEnfant(t.enfant_id)}</td>
                    <td>{montant(t.montant)}</td>
                    <td>
                      <span className={'hist-statut hist-statut-' + t.statut}>{LIBELLES[t.statut]}</span>
                    </td>
                    <td>
                      {t.statut === 'en_attente' ? (
                        <div className="actions-ligne">
                          <button className="btn btn-principal" onClick={() => changerStatut(t, 'valide')}>
                            Valider
                          </button>
                          <button className="btn btn-secondaire" onClick={() => changerStatut(t, 'echoue')}>
                            Rejeter
                          </button>
                        </div>
                      ) : (
                        <span className="texte-doux">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  )
}