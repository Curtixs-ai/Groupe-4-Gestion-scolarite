import { useState } from 'react'
import { BellRing, Send } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, classes } from '../data/exemples'

const TYPES = ['Échéance de frais', 'Retard de paiement', 'Paiement à compléter']

const rappelsInitiaux = [
  { id: 1, date: '25/11/2025', type: 'Échéance de frais', classe: '6ème A', message: 'Rappel de paiement de la tranche 3.', parents: 1 },
  { id: 2, date: '20/11/2025', type: 'Rappel de paiement', classe: 'Toutes les classes', message: 'Pensez à régler les frais en attente.', parents: 2 },
]

export default function ComptableRappels() {
  const [type, setType] = useState(TYPES[0])
  const [classe, setClasse] = useState('Toutes les classes')
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [rappels, setRappels] = useState(rappelsInitiaux)

  const concernes = enfants.filter(
    (e) => e.reste > 0 && (classe === 'Toutes les classes' || e.classe.startsWith(classe))
  ).length

  const envoyer = (e) => {
    e.preventDefault()
    setErreur('')
    setSucces('')

    if (message.trim() === '') {
      setErreur("Écris un message avant d'envoyer.")
      return
    }
    if (concernes === 0) {
      setErreur('Aucun parent concerné par ce rappel.')
      return
    }

    const nouveau = {
      id: Date.now(),
      date: new Date().toLocaleDateString('fr-FR'),
      type,
      classe,
      message: message.trim(),
      parents: concernes,
    }
    setRappels([nouveau, ...rappels])
    setMessage('')
    setSucces('Rappel envoyé à ' + concernes + ' parent(s).')
  }

  return (
    <div>
      <Banniere
        titre="Gestion des rappels"
        sousTitre="Envoie des rappels de paiement aux parents."
        icone={<BellRing size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Rappels envoyés</span><strong>{rappels.length}</strong></div>
        <div className="hist-stat"><span>Parents concernés</span><strong>{concernes}</strong></div>
      </div>

      <div className="cpt-deux" style={{ marginBottom: 20 }}>
        <div className="carte">
          <h2 className="section-titre">Créer un rappel</h2>
          <form onSubmit={envoyer} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="champ">
              Type de rappel
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>

            <label className="champ">
              Classe concernée
              <select value={classe} onChange={(e) => setClasse(e.target.value)}>
                <option>Toutes les classes</option>
                {classes.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>

            <label className="champ">
              Message
              <textarea
                className="champ-texte"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Écris ton message aux parents..."
              />
            </label>

            {erreur && <p className="message-erreur">{erreur}</p>}
            {succes && <p className="message-succes">{succes}</p>}

            <button type="submit" className="btn btn-principal">
              <Send size={16} /> Envoyer le rappel
            </button>
          </form>
        </div>

        <div className="carte apercu" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
          <h2 className="section-titre">Aperçu du message</h2>
          <p><strong>{type}</strong></p>
          <p className="texte-doux">Classe : {classe}</p>
          <p>{message.trim() || 'Ton message apparaîtra ici.'}</p>
          <p className="texte-doux">Canal : notification dans l'application</p>
        </div>
      </div>

      <div className="carte">
        <h2 className="section-titre">Rappels envoyés</h2>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr><th>Date</th><th>Type</th><th>Classe</th><th>Message</th><th>Parents</th></tr>
            </thead>
            <tbody>
              {rappels.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.type}</td>
                  <td>{r.classe}</td>
                  <td>{r.message}</td>
                  <td>{r.parents}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}