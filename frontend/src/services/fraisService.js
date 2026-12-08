import axios from 'axios'

const API = 'http://127.0.0.1:8000/api'

// Transforme les lignes "frais" de l'API en lignes "par cycle" pour la page
export async function lireTarifsApi() {
  const { data } = await axios.get(API + '/frais')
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
  await axios.put(API + '/frais/tarifs', { tarifs })
}
export const lireArticlesApi = () => axios.get(API + '/frais/articles').then((r) => r.data)
export const creerArticleApi = (donnees) => axios.post(API + '/frais/articles', donnees).then((r) => r.data)
export const modifierArticleApi = (id, donnees) => axios.put(API + '/frais/articles/' + id, donnees).then((r) => r.data)
export const supprimerArticleApi = (id) => axios.delete(API + '/frais/articles/' + id).then((r) => r.data)