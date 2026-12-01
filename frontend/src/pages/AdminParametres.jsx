import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, CheckCircle } from 'lucide-react'
import { anneesExemples, cyclesExemples } from '../data/exemples'

const VIDE = { libelle: '', debut: '', fin: '' }

// 2026-09-01 devient 01/09/2026
const formaterDate = (date) => {
  const [a, m, j] = date.split('-')
  return j + '/' + m + '/' + a
}

// Statut d'une année : active, terminée ou à venir
const statutAnnee = (annee) => {
  if (annee.courante) return { classe: 'actif', libelle: 'Active' }
  const aujourdhui = new Date().toISOString().slice(0, 10)
  if (annee.fin < aujourdhui) return { classe: 'terminee', libelle: 'Terminée' }
  return { classe: 'avenir', libelle: 'À venir' }
}

export default function AdminParametres() {
  const [annees, setAnnees] = useState(anneesExemples)
  const [form, setForm] = useState(VIDE)
  const [enEdition, setEnEdition] = useState(null) // id de l'année modifiée, null = nouvelle année
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  const triees = [...annees].sort((a, b) => b.debut.localeCompare(a.debut))
  const courante = annees.find((a) => a.courante)
  const totalClasses = cyclesExemples.reduce((n, c) => n + c.classes.length, 0)

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const nouvelle = () => {
    setEnEdition(null)
    setForm(VIDE)
    setErreur('')
    setMessage('')
  }

  const modifier = (annee) => {
    setEnEdition(annee.id)
    setForm({ libelle: annee.libelle, debut: annee.debut, fin: annee.fin })
    setErreur('')
    setMessage('')
  }

  const reinitialiser = () => {
    const annee = annees.find((a) => a.id === enEdition)
    setForm(annee ? { libelle: annee.libelle, debut: annee.debut, fin: annee.fin } : VIDE)
    setErreur('')
    setMessage('')
  }

  const enregistrer = (e) => {
    e.preventDefault()
    setErreur('')
    setMessage('')
    const libelle = form.libelle.trim()

    if (!libelle) return setErreur("Le libellé de l'année est obligatoire (ex. 2026-2027).")
    if (!form.debut || !form.fin) return setErreur('Les deux dates sont obligatoires.')
    if (form.fin <= form.debut) return setErreur('La date de fin doit être après la date de début.')
    if (annees.some((a) => a.libelle === libelle && a.id !== enEdition)) {
      return setErreur('Cette année scolaire existe déjà.')
    }

    if (enEdition) {
      setAnnees(annees.map((a) => (a.id === enEdition ? { ...a, libelle, debut: form.debut, fin: form.fin } : a)))
      setMessage('Année scolaire modifiée.')
    } else {
      setAnnees([...annees, { id: Date.now(), libelle, debut: form.debut, fin: form.fin, courante: false }])
      setMessage('Année scolaire ajoutée.')
    }
    setEnEdition(null)
    setForm(VIDE)
  }

  // Une seule année peut être la courante
  const definirCourante = (id) => {
    setAnnees(annees.map((a) => ({ ...a, courante: a.id === id })))
  }

  const supprimer = (annee) => {
    if (annee.courante) return
    if (window.confirm("Supprimer l'année " + annee.libelle + " ?")) {
      setAnnees(annees.filter((a) => a.id !== annee.id))
      if (enEdition === annee.id) nouvelle()
    }
  }

  return (
    <div>
      <h1>Paramètres</h1>
      <p className="par-intro">
        Année courante : {courante ? courante.libelle : 'aucune'}. {annees.length} années enregistrées.
      </p>

      <div className="par-grille">
        <section className="par-carte">
          <div className="par-entete">
            <h2>Années scolaires</h2>
            <button className="par-btn plein" onClick={nouvelle}>
              <Plus size={16} /> Nouvelle année
            </button>
          </div>

          <table className="par-table">
            <thead>
              <tr>
                <th>Année</th>
                <th>Statut</th>
                <th>Début</th>
                <th>Fin</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {triees.map((a) => {
                const s = statutAnnee(a)
                return (
                  <tr key={a.id}>
                    <td>{a.libelle}</td>
                    <td><span className={'par-badge ' + s.classe}>{s.libelle}</span></td>
                    <td>{formaterDate(a.debut)}</td>
                    <td>{formaterDate(a.fin)}</td>
                    <td>
                      <div className="par-icones">
                        <button className="par-icone" title="Modifier" onClick={() => modifier(a)}>
                          <Pencil size={14} />
                        </button>
                        <button
                          className="par-icone"
                          title="Définir comme année courante"
                          disabled={a.courante}
                          onClick={() => definirCourante(a.id)}
                        >
                          <CheckCircle size={14} />
                        </button>
                        <button
                          className="par-icone danger"
                          title="Supprimer"
                          disabled={a.courante}
                          onClick={() => supprimer(a)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <section className="par-carte">
          <h2>{enEdition ? "Modifier l'année scolaire" : 'Nouvelle année scolaire'}</h2>
          <form onSubmit={enregistrer}>
            <label className="par-champ">
              Année scolaire *
              <input name="libelle" placeholder="2027-2028" value={form.libelle} onChange={changer} />
            </label>
            <div className="par-dates">
              <label className="par-champ">
                Date de début *
                <input type="date" name="debut" value={form.debut} onChange={changer} />
              </label>
              <label className="par-champ">
                Date de fin *
                <input type="date" name="fin" value={form.fin} onChange={changer} />
              </label>
            </div>

            {erreur && <p className="par-erreur">{erreur}</p>}
            {message && <p className="par-ok">{message}</p>}

            <div className="par-actions">
              <button type="button" className="par-btn" onClick={reinitialiser}>Réinitialiser</button>
              <button type="submit" className="par-btn plein">Enregistrer</button>
            </div>
          </form>
        </section>
      </div>

      <section className="par-carte">
        <div className="par-entete">
          <h2>Cycles et classes</h2>
          <Link to="/admin/classes" className="par-btn">Voir les classes</Link>
        </div>
        {cyclesExemples.map((c) => (
          <div key={c.nom} className="par-cycle">
            <strong>{c.nom}</strong>
            <span>{c.classes.length} classes : {c.classes.join(', ')}</span>
          </div>
        ))}
        <p className="par-intro">{totalClasses} classes réparties en {cyclesExemples.length} cycles.</p>
      </section>
    </div>
  )
}