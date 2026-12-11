import api from './api'

export async function lireStatistiquesApi() {
  const { data } = await api.get('/statistiques')
  return data
}