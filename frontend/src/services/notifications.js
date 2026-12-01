import api from './api'

// Partie 7 : appels à l'API des notifications du parent (voir frontend/API.md).
export const notificationsApi = {
  liste: () => api.get('/notifications'),
  nonLues: () => api.get('/notifications/non-lues'),
  marquerLue: (id) => api.post(`/notifications/${id}/lue`),
  toutMarquer: () => api.post('/notifications/lues'),
}

// La page et la cloche sont deux composants séparés : quand la page change
// l'état « lu », elle prévient la cloche avec cet événement pour qu'elle se recharge.
const EVENEMENT = 'notifications-modifiees'

export function signalerChangement() {
  window.dispatchEvent(new Event(EVENEMENT))
}

export function surChangement(callback) {
  window.addEventListener(EVENEMENT, callback)
  return () => window.removeEventListener(EVENEMENT, callback)
}
