import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { utilisateursExemples } from '../data/exemples'

const FILTRES = [
  { valeur: 'tous', libelle: 'Tous' },
  { valeur: 'parent', libelle: 'Parents' },
  { valeur: 'comptable', libelle: 'Comptables' },
  { valeur: 'administrateur', libelle: 'Administrateurs' },
]

const LIBELLE_ROLE = { parent: 'Parent', comptable: 'Comptable', administrateur: 'Administrateur' }

export default function AdminUtilisateurs() {
  const [liste, setListe] = useState(utilisateursExemples)
  const [filtre, setFiltre] = useState('tous')
  const [recherche, setRecherche] = useState('')
  const [formOuvert, setFormOuvert] = useState(false)
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '' })
  const [erreur, setErreur] = useState('')

  const affiches = liste
    .filter((u) => filtre === 'tous' || u.role === filtre)
    .filter((u) =>
      (u.nom + ' ' + u.identifiant).toLowerCase().includes(recherche.toLowerCase())
    )

  const basculer = (id) => {
    setListe(liste.map((u) => (u.id === id ? { ...u, actif: !u.actif } : u)))
  }

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const ajouterComptable = (e) => {
    e.preventDefault()
    setErreur('')
    if (!form.nom.trim()) return setErreur('Le nom est obligatoire.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setErreur('E-mail invalide.')
    if (form.motDePasse.length < 6) return setErreur('Le mot de passe doit avoir au moins 6 caractères.')
    if (liste.some((u) => u.identifiant === form.email)) return setErreur('Cet e-mail existe déjà.')

    setListe([
      ...liste,
      { id: Date.now(), nom: form.nom.trim(), identifiant: form.email, role: 'comptable', actif: true },
    ])
    setForm({ nom: '', email: '', motDePasse: '' })
    setFormOuvert(false)
  }

  return (
    <div>
      <div className="usr-entete">
        <div>
          <h1>Utilisateurs</h1>
          <p className="usr-intro">{liste.length} comptes au total.</p>
        </div>
        <button className="usr-ajout" onClick={() => setFormOuvert(!formOuvert)}>
          <UserPlus size={16} /> Ajouter un comptable
        </button>
      </div>

      {formOuvert && (
        <form className="usr-form" onSubmit={ajouterComptable}>
          <input name="nom" placeholder="Nom complet" value={form.nom} onChange={changer} />
          <input name="email" placeholder="E-mail" value={form.email} onChange={changer} />
          <input
            name="motDePasse"
            type="password"
            placeholder="Mot de passe"
            value={form.motDePasse}
            onChange={changer}
          />
          <button type="submit">Créer</button>
          {erreur && <p className="usr-erreur">{erreur}</p>}
        </form>
      )}

      <div className="usr-barre">
        <div className="usr-filtres">
          {FILTRES.map((f) => (
            <button
              key={f.valeur}
              className={filtre === f.valeur ? 'usr-filtre actif' : 'usr-filtre'}
              onClick={() => setFiltre(f.valeur)}
            >
              {f.libelle}
            </button>
          ))}
        </div>
        <input
          className="usr-recherche"
          placeholder="Rechercher un nom, un e-mail, un téléphone..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      <table className="usr-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Identifiant</th>
            <th>Rôle</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {affiches.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.identifiant}</td>
              <td>{LIBELLE_ROLE[u.role]}</td>
              <td>
                <span className={u.actif ? 'usr-badge actif' : 'usr-badge inactif'}>
                  {u.actif ? 'Actif' : 'Désactivé'}
                </span>
              </td>
              <td>
                {u.role !== 'administrateur' && (
                  <button className="usr-action" onClick={() => basculer(u.id)}>
                    {u.actif ? 'Désactiver' : 'Réactiver'}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {affiches.length === 0 && (
            <tr>
              <td colSpan="5" className="usr-vide">Aucun utilisateur trouvé.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}