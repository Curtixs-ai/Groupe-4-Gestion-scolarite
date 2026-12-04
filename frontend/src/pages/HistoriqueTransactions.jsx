import { useState , useEffect } from 'react'
import { History } from 'lucide-react'
import Banniere from '../components/Banniere'
import { montant } from '../data/exemples'
import api from '../services/api'

const LIBELLES = { valide: 'Réussi', en_attente: 'En attente', echoue: 'Échoué' }

export default function HistoriqueTransactions() {
  const [enfantId, setEnfantId] = useState('tous')
  const [statut, setStatut] = useState('tous')
  const [transactions, setTransactions] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.get('/paiements')
      .then((res) =>
        setTransactions(
          res.data.map((p) => ({
            id: p.id,
            reference: p.reference,
            date: (p.date || p.created_at || '').slice(0, 10),
            enfant_id: p.enfant_id,
            enfant: p.enfant_prenom + ' ' + p.enfant_nom,
            type: p.frais,
            montant: Number(p.montant),
            statut: p.statut,
          }))
        )
      )
      .catch(() => setErreur('Impossible de charger les paiements.'))
  }, [])

  const enfants = [
    ...new Map(transactions.map((t) => [t.enfant_id, { id: t.enfant_id, nom: t.enfant }])).values(),
  ]

  const liste = transactions.filter(
    (t) =>
      (enfantId === 'tous' || t.enfant_id === Number(enfantId)) &&
      (statut === 'tous' || t.statut === statut)
  )

  const total = liste.filter((t) => t.statut === 'valide').reduce((somme, t) => somme + t.montant, 0)
  const compter = (s) => liste.filter((t) => t.statut === s).length

  return (
    <div>
      <Banniere
        titre="Historique des transactions"
        sousTitre="Consultez l'historique de tous vos paiements."
        icone={<History size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Total payé</span><strong>{montant(total)}</strong></div>
        <div className="hist-stat"><span>Paiements réussis</span><strong>{compter('valide')}</strong></div>
        <div className="hist-stat"><span>En attente</span><strong>{compter('en_attente')}</strong></div>
        <div className="hist-stat"><span>Échoués</span><strong>{compter('echoue')}</strong></div>
      </div>

      <div className="carte">
        <div className="hist-filtres">
          <label className="champ">
            Enfant
            <select value={enfantId} onChange={(e) => setEnfantId(e.target.value)}>
              <option value="tous">Tous les enfants</option>
              {enfants.map((e) => (
                <option key={e.id} value={e.id}>{e.nom}</option>
              ))}
            </select>
          </label>
          <label className="champ">
            Statut
            <select value={statut} onChange={(e) => setStatut(e.target.value)}>
              <option value="tous">Tous</option>
              <option value="valide">Réussi</option>
              <option value="en_attente">En attente</option>
              <option value="echoue">Échoué</option>
            </select>
          </label>
        </div>

        {liste.length === 0 ? (
          <p className="texte-doux">Aucune transaction ne correspond à ces filtres.</p>
        ) : (
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Référence</th>
                  <th>Élève</th>
                  <th>Type de frais</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {liste.map((t) => (
                  <tr key={t.id}>
                    <td>{t.date}</td>
                    <td>{t.reference}</td>
                    <td>{t.enfant}</td>
                    <td>{t.type}</td>
                    <td>{montant(t.montant)}</td>
                    <td>
                      <span className={'hist-statut hist-statut-' + t.statut}>{LIBELLES[t.statut]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}