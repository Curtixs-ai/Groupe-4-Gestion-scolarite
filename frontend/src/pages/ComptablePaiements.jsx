import { useEffect, useState } from 'react'
import { CreditCard } from 'lucide-react'
import Banniere from '../components/Banniere'
import SuiviFraisGeneraux from './SuiviFraisGeneraux'
import api from '../services/api'
import { montant } from '../data/exemples'

const LIBELLES = { valide: 'Réussi', en_attente: 'En attente', echoue: 'Échoué' }

// '2026-12-11 10:00:00' -> '11/12/2026'
const formaterDate = (d) => {
  if (!d) return '—'
  const x = new Date(String(d).replace(' ', 'T'))
  return isNaN(x) ? '—' : x.toLocaleDateString('fr-FR')
}

export default function ComptablePaiements() {
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [statut, setStatut] = useState('tous')
  const [recherche, setRecherche] = useState('')
  const [onglet, setOnglet] = useState('paiements')

  useEffect(() => {
    api
      .get('/paiements')
      .then((res) => setListe(res.data))
      .catch(() => setErreur('Impossible de charger les paiements.'))
      .finally(() => setChargement(false))
  }, [])

  const nomEleve = (t) => `${t.enfant_prenom ?? ''} ${t.enfant_nom ?? ''}`.trim()
  const libelleFrais = (t) => t.frais + (t.tranche_numero ? ' - tranche ' + t.tranche_numero : '')

  const compter = (s) => liste.filter((t) => t.statut === s).length
  const totalReussi = liste
    .filter((t) => t.statut === 'valide')
    .reduce((somme, t) => somme + Number(t.montant), 0)

  // On garde les paiements qui correspondent au statut ET à la recherche
  const mot = recherche.toLowerCase()
  const affichees = liste.filter(
    (t) =>
      (statut === 'tous' || t.statut === statut) &&
      ((t.reference ?? '').toLowerCase().includes(mot) || nomEleve(t).toLowerCase().includes(mot))
  )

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
            {erreur && <p className="message-erreur">{erreur}</p>}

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

            {chargement ? (
              <p className="texte-doux">Chargement des paiements...</p>
            ) : affichees.length === 0 ? (
              <p className="texte-doux">Aucun paiement ne correspond à votre recherche.</p>
            ) : (
              <div className="hist-tableau-conteneur">
                <table className="hist-table">
                  <thead>
                    <tr>
                      <th>Référence</th>
                      <th>Date</th>
                      <th>Élève</th>
                      <th>Frais</th>
                      <th>Opérateur</th>
                      <th>Montant</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {affichees.map((t) => (
                      <tr key={t.id}>
                        <td>{t.reference}</td>
                        <td>{formaterDate(t.date || t.created_at)}</td>
                        <td>{nomEleve(t)}</td>
                        <td>{libelleFrais(t)}</td>
                        <td>{t.operateur || '—'}</td>
                        <td>{montant(Number(t.montant))}</td>
                        <td>
                          <span className={'hist-statut hist-statut-' + t.statut}>{LIBELLES[t.statut] ?? t.statut}</span>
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