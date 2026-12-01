import api from './api'

export const parentsApi = {
  register: (data) => api.post('/register', data),
  verifyPhone: (telephone, code_confirmation) => api.post('/verify-phone', { telephone, code_confirmation }),
  requestLoginCode: (telephone) => api.post('/login/code', { telephone }),
  login: (telephone, code_confirmation) => api.post('/login', { telephone, code_confirmation }),
  logout: (token) => api.post('/logout', {}, { headers: { Authorization: `Bearer ${token}` } }),
  classes: () => api.get('/classes'),
  enfants: () => api.get('/enfants'),
  ajouterEnfant: (data) => api.post('/enfants', data),
  enfant: (id) => api.get(`/enfants/${id}`),
  reinscrire: (id, data) => api.post(`/enfants/${id}/reinscription`, data),
}
