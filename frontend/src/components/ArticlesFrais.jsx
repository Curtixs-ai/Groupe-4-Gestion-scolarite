import { useState, useEffect } from 'react'
import { Plus, Trash2, Save } from 'lucide-react'
import { montant } from '../data/exemples'
import {
  lireArticlesApi, creerArticleApi, modifierArticleApi, supprimerArticleApi,
} from '../services/fraisService'

export default function ArticlesFrais() {
  const [articles, setArticles] = useState([])
  const [libelle, setLibelle] = useState('')
  const [prix, setPrix] = useState('')
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  // Un article est enregistré une fois par cycle : on les regroupe par nom
  function charger() {
    lireArticlesApi()
      .then((lignes) => {
        const groupes = {}
        lignes.forEach((l) => {
          if (!groupes[l.libelle]) groupes[l.libelle] = { libelle: l.libelle, montant: l.montant, ids: [] }
          groupes[l.libelle].ids.push(l.id)
        })
        setArticles(Object.values(groupes))
      })
      .catch(() => setErreur('Impossible de charger les articles.'))
  }

  useEffect(charger, [])

  function ajouter(e) {
    e.preventDefault()
    setErreur('')
    setSucces('')
    creerArticleApi({ libelle, montant: Number(prix) })
      .then(() => {
        setLibelle('')
        setPrix('')
        setSucces('Article ajouté.')
        charger()
      })
      .catch((err) => setErreur(err.response?.data?.message || "L'ajout a échoué."))
  }

  function changerPrix(article, valeur) {
    setSucces('')
    setArticles(articles.map((a) => (a.libelle === article.libelle ? { ...a, montant: valeur } : a)))
  }

  function enregistrer(article) {
    Promise.all(
      article.ids.map((id) => modifierArticleApi(id, { libelle: article.libelle, montant: Number(article.montant) }))
    )
      .then(() => { setErreur(''); setSucces('Prix enregistré.') })
      .catch(() => setErreur("L'enregistrement a échoué."))
  }

  function supprimer(article) {
    if (!window.confirm('Supprimer « ' + article.libelle + ' » ?')) return
    Promise.all(article.ids.map((id) => supprimerArticleApi(id)))
      .then(() => { setErreur(''); setSucces('Article supprimé.'); charger() })
      .catch((err) => setErreur(err.response?.data?.message || 'Suppression impossible.'))
  }

  return (
    <div>
      {erreur && <p className="message-erreur">{erreur}</p>}
      {succes && <p className="message-succes">{succes}</p>}

      <form onSubmit={ajouter} className="formulaire-actions" style={{ gap: 12, marginBottom: 16 }}>
        <input
          className="tarif-input"
          style={{ flex: 1 }}
          placeholder="Article (ex. Tissu kaki)"
          value={libelle}
          onChange={(e) => setLibelle(e.target.value)}
          required
        />
        <input
          className="tarif-input"
          type="number"
          min="0"
          placeholder="Prix (FCFA)"
          value={prix}
          onChange={(e) => setPrix(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-principal"><Plus size={16} /> Ajouter</button>
      </form>

      <div className="hist-tableau-conteneur">
        <table className="hist-table">
          <thead>
            <tr><th>Article</th><th>Prix (FCFA)</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {articles.length === 0 && (
              <tr><td colSpan="3">Aucun article pour le moment.</td></tr>
            )}
            {articles.map((a) => (
              <tr key={a.libelle}>
                <td><strong>{a.libelle}</strong></td>
                <td>
                  <input
                    className="tarif-input"
                    type="number"
                    min="0"
                    value={a.montant}
                    onChange={(e) => changerPrix(a, e.target.value)}
                  />
                  {' '}<small>{montant(Number(a.montant))}</small>
                </td>
                <td>
                  <button className="btn" onClick={() => enregistrer(a)}><Save size={16} /></button>{' '}
                  <button className="btn" onClick={() => supprimer(a)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}