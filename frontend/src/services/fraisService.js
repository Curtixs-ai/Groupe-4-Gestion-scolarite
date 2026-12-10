import api from './api'

// Transforme les lignes "frais" de l'API en lignes "par cycle" pour la page
export async function lireTarifsApi() {
  const { data } = await api.get('/frais')
  const parCycle = {}

  data.forEach((f) => {
    const nom = f.cycle.libelle
    if (!parCycle[nom]) {
      parCycle[nom] = { cycle: nom, inscription: 0, reinscription: 0, scolarite: 0, tranches: 3 }
    }
    if (f.type === 'inscription' && f.statut_eleve === 'nouveau') parCycle[nom].inscription = f.montant
    if (f.type === 'inscription' && f.statut_eleve === 'ancien') parCycle[nom].reinscription = f.montant
    if (f.type === 'scolarite') {
      parCycle[nom].scolarite = f.montant
      if (f.tranches.length > 0) parCycle[nom].tranches = f.tranches.length
    }
  })

  return Object.values(parCycle)
}

export async function enregistrerTarifsApi(tarifs) {
  await api.put('/frais/tarifs', { tarifs })
}

export const lireArticlesApi = () => api.get('/frais/articles').then((r) => r.data)
export const creerArticleApi = (donnees) => api.post('/frais/articles', donnees).then((r) => r.data)
export const modifierArticleApi = (id, donnees) => api.put('/frais/articles/' + id, donnees).then((r) => r.data)
export const supprimerArticleApi = (id) => api.delete('/frais/articles/' + id).then((r) => r.data)
export async function lireSuiviArticlesApi() {
  const { data } = await api.get('/frais/articles/suivi')
  return data
}