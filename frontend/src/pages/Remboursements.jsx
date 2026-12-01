import { useEffect, useState } from 'react'
import api from '../services/api'
import { Undo2 } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, transactions, demandes, motifs, montant } from '../data/exemples'

const LIBELLES = { en_attente: 'En attente', valide: 'Remboursé', refuse: 'Refusé' }

function genererReference() {
  const d = new Date()
  const jour = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
  return 'REF-' + jour + '-' + String(Math.floor(Math.random() * 10000)).padStart(4, '0')
}

export default function Remboursements() {
  const [liste, setListe] = useState(demandes)
  const [paiements, setPaiements] = useState(transactions)
  const [form, setForm] = useState({ transaction_id: '', motif: '', description: '' })
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  useEffect(() => {
  const token = localStorage.getItem('token')
  if (!token || token === 'simule') return

  api.get('/remboursements')
    .then(({ data }) => {
      setListe(data.map((demande) => ({
        ...demande,
        reference: `REM-${demande.id}`,
        date: demande.created_at
          ? new Date(demande.created_at).toLocaleDateString('fr-FR')
          : '',
      })))
    })
    .catch(() => setErreur('Impossible de charger vos demandes.'))

  
  api.get('/paiements')
    .then(({ data }) => setPaiements(data))
    .catch(() => {
      // La route de paiement n'est pas encore disponible : on garde les exemples.
    })
  }, [])

  // Seules les transactions réussies peuvent être remboursées
  const eligibles = paiements.filter((t) => t.statut === 'valide')

  const nomEnfant = (id) => {
    const e = enfants.find((x) => x.id === id)
    return e ? e.prenom + ' ' + e.nom : ''
  }

  const compter = (s) => liste.filter((d) => d.statut === s).length

  function modifier(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function soumettre(e) {
    e.preventDefault()
    setSucces('')
    const t = eligibles.find((x) => x.id === Number(form.transaction_id))
    if (!t || !form.motif) {
      setErreur('Choisissez la transaction et le motif.')
      return
    }
    if (liste.some((d) => (d.paiement_id ?? d.transaction_id) === t.id && d.statut === 'en_attente')) {
      setErreur('Une demande est déjà en attente pour cette transaction.')
      return
    }
    if (localStorage.getItem('token') !== 'simule') {
      try {
        const reponse = await api.post('/remboursements', {
          paiement_id: t.id,
          montant: t.montant,
          motif: form.description.trim()
            ? `${form.motif} : ${form.description.trim()}`
            : form.motif,
        })

        const demande = reponse.data.remboursement

        setListe((courante) => [{
          ...demande,
          reference: `REM-${demande.id}`,
          date: demande.created_at
            ? new Date(demande.created_at).toLocaleDateString('fr-FR')
            : '',
        }, ...courante])
        setForm({ transaction_id: '', motif: '', description: '' })
        setErreur('')
        setSucces('Votre demande a été envoyée.')
      } catch (erreurApi) {
        setErreur(erreurApi.response?.data?.message ?? 'Impossible d’envoyer la demande.')
      }
      return
    }
    const nouvelle = {
      id: Date.now(),
      reference: genererReference(),
      date: new Date().toLocaleDateString('fr-FR'),
      transaction_id: t.id,
      motif: form.motif,
      description: form.description,
      montant: t.montant,
      statut: 'en_attente',
    }
    setListe([nouvelle, ...liste])
    setForm({ transaction_id: '', motif: '', description: '' })
    setErreur('')
    setSucces('Votre demande ' + nouvelle.reference + ' a été envoyée. Vous serez notifié dès qu\'elle sera traitée.')
  }

  return (
    <div>
      <Banniere
        titre="Remboursements"
        sousTitre="Demandez un remboursement et suivez vos demandes."
        icone={<Undo2 size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Total demandes</span><strong>{liste.length}</strong></div>
        <div className="hist-stat"><span>En attente</span><strong>{compter('en_attente')}</strong></div>
        <div className="hist-stat"><span>Remboursées</span><strong>{compter('valide')}</strong></div>
        <div className="hist-stat"><span>Refusées</span><strong>{compter('refuse')}</strong></div>
      </div>

      <form className="carte" onSubmit={soumettre}>
        <h2 className="section-titre">Nouvelle demande</h2>
        {erreur && <p className="message-erreur">{erreur}</p>}
        {succes && <p className="message-succes">{succes}</p>}

        <div className="formulaire-grille">
          <label className="champ">
            Transaction concernée *
            <select name="transaction_id" value={form.transaction_id} onChange={modifier}>
              <option value="">Choisir une transaction</option>
              {eligibles.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.reference ?? `Paiement #${t.id}`} ·{' '}
                  {t.enfant_prenom
                    ? `${t.enfant_prenom} ${t.enfant_nom}`
                    : nomEnfant(t.enfant_id)} · {montant(t.montant)}
                </option>
              ))}
            </select>
          </label>
          <label className="champ">
            Motif *
            <select name="motif" value={form.motif} onChange={modifier}>
              <option value="">Choisir un motif</option>
              {motifs.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="champ">
            Description (facultatif)
            <input
              name="description"
              value={form.description}
              onChange={modifier}
              placeholder="Expliquez brièvement votre demande"
            />
          </label>
        </div>

        <div className="formulaire-actions">
          <span />
          <button type="submit" className="btn btn-principal">Soumettre la demande</button>
        </div>
      </form>

      <div className="carte">
        <h2 className="section-titre">Mes demandes</h2>
        {liste.length === 0 ? (
          <p className="texte-doux">Vous n'avez fait aucune demande.</p>
        ) : (
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Date</th>
                  <th>Motif</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {liste.map((d) => (
                  <tr key={d.id}>
                    <td>{d.reference}</td>
                    <td>{d.date}</td>
                    <td>{d.motif}</td>
                    <td>{montant(d.montant)}</td>
                    <td>
                      <span className={'hist-statut hist-statut-' + d.statut}>{LIBELLES[d.statut]}</span>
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