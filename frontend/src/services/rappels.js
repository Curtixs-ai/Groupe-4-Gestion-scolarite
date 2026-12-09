import api from './api'

// Partie 7 : règles de rappel du comptable (voir frontend/API.md).
export const rappelsApi = {
  liste: () => api.get('/rappels'),
  creer: (regle) => api.post('/rappels', regle),
  modifier: (id, champs) => api.put(`/rappels/${id}`, champs),
  supprimer: (id) => api.delete(`/rappels/${id}`),
  envoyerMaintenant: () => api.post('/rappels/envoyer'),
}
