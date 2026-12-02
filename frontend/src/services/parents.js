import api from './api'

export const parentsApi = {
  register: (data) => api.post('/register', data),
  login: (telephone, password) => api.post('/login', { telephone, password }),
  logout: (token) => api.post('/logout', {}, { headers: { Authorization: 'Bearer ${token}' } }),
  classes: () => api.get('/classes'),
  enfants: () => api.get('/enfants'),
  ajouterEnfant: (data) => api.post('/enfants', data),
  enfant: (id) => api.get('/enfants/${id}'),
  reinscrire: (id, data) => api.post('/enfants/${id}/reinscription', data),
} 