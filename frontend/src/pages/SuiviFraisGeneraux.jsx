import { useEffect, useState } from 'react'
import { lireSuiviArticlesApi } from '../services/fraisService'

const fcfa = (n) => Number(n || 0).toLocaleString('fr-FR') + ' FCFA'

export default function SuiviFraisGeneraux() {
  const [articles, setArticles] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [ouvert, setOuvert] = useState(null)
  const [filtre, setFiltre] = useState('tous')

  useEffect(() => {
    lireSuiviArticlesApi()
      .then((data) => setArticles(data))
      .catch(() => setErreur('Impossible de charger le suivi des frais généraux.'))
      .finally(() => setChargement(false))
  }, [])

  if (chargement) return <div className="carte"><p className="texte-doux">Chargement...</p></div>
  if (erreur) return <div className="carte"><p className="texte-doux">{erreur}</p></div>
  if (articles.length === 0) {
    return <div className="carte"><p className="texte-doux">Aucun article de frais généraux n'a encore été créé par l'administrateur.</p></div>
  }

  const article = articles.find((a) => a.libelle === ouvert)
  const eleves = article
    ? article.eleves.filter((e) => filtre === 'tous' || e.statut === filtre)
    : []

  return (
    <div>
      <div className="carte">
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Prix</th>
                <th>Ont payé</th>
                <th>Restent</th>
                <th>Encaissé</th>
                <th>Suivi</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.libelle}>
                  <td>{a.libelle}</td>
                  <td>{a.prix}</td>
                  <td>{a.nb_payes}</td>
                  <td>{a.nb_impayes}</td>
                  <td>{fcfa(a.encaisse)}</td>
                  <td>
                    <button
                      className="btn btn-secondaire"
                      onClick={() => { setOuvert(a.libelle === ouvert ? null : a.libelle); setFiltre('tous') }}
                    >
                      {a.libelle === ouvert ? 'Fermer' : 'Voir les élèves'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {article && (
        <div className="carte">
          <h3>{article.libelle}</h3>
          <div className="hist-filtres">
            <select value={filtre} onChange={(e) => setFiltre(e.target.value)}>
              <option value="tous">Tous les élèves</option>
              <option value="paye">Ont payé</option>
              <option value="impaye">N'ont pas payé</option>
            </select>
          </div>
          {eleves.length === 0 ? (
            <p className="texte-doux">Aucun élève dans cette catégorie.</p>
          ) : (
            <div className="hist-tableau-conteneur">
              <table className="hist-table">
                <thead>
                  <tr><th>Élève</th><th>Classe</th><th>Payé</th><th>Reste</th><th>Statut</th></tr>
                </thead>
                <tbody>
                  {eleves.map((e) => (
                    <tr key={e.inscription_id + '-' + e.frais_id}>
                      <td>{e.nom}</td>
                      <td>{e.classe}</td>
                      <td>{fcfa(e.paye)}</td>
                      <td>{fcfa(e.reste)}</td>
                      <td>
                        <span className={'hist-statut hist-statut-' + (e.statut === 'paye' ? 'valide' : 'echoue')}>
                          {e.statut === 'paye' ? 'Payé' : 'Non payé'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}