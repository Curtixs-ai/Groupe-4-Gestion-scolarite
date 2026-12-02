import { useEffect, useState } from 'react'
import { Bell, CreditCard, CircleX, Clock, Undo2, UserCheck } from 'lucide-react'
import Banniere from '../components/Banniere'
import { notificationsApi, signalerChangement } from '../services/notifications'

// Une icône par type de notification renvoyé par l'API.
const ICONES = {
  rappel: <Clock size={20} />,
  paiement_valide: <CreditCard size={20} />,
  paiement_echoue: <CircleX size={20} />,
  remboursement_valide: <Undo2 size={20} />,
  remboursement_refuse: <Undo2 size={20} />,
  inscription_confirmee: <UserCheck size={20} />,
}

// "2026-12-01T20:48:16+00:00" -> "01/12/2026 à 21:48" (heure locale du navigateur)
function formaterDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR') + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default function Notifications() {
  const [liste, setListe] = useState([])
  const [filtre, setFiltre] = useState('toutes')
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  // Au chargement de la page : on demande la liste au serveur.
  useEffect(() => {
    notificationsApi.liste()
      .then(({ data }) => setListe(data))
      .catch(() => setErreur('Impossible de charger vos notifications. Réessayez plus tard.'))
      .finally(() => setChargement(false))
  }, [])

  const nonLues = liste.filter((n) => !n.lu).length
  const affichees = filtre === 'non_lues' ? liste.filter((n) => !n.lu) : liste

  async function marquerLue(id) {
    try {
      const { data } = await notificationsApi.marquerLue(id)
      setListe((l) => l.map((n) => (n.id === id ? data : n)))
      signalerChangement()
    } catch {
      setErreur("La notification n'a pas pu être marquée comme lue.")
    }
  }

  async function toutMarquer() {
    try {
      await notificationsApi.toutMarquer()
      setListe((l) => l.map((n) => ({ ...n, lu: true })))
      signalerChangement()
    } catch {
      setErreur("Les notifications n'ont pas pu être marquées comme lues.")
    }
  }

  return (
    <div>
      <Banniere
        titre="Notifications"
        sousTitre="Restez informé de vos paiements et de vos démarches."
        icone={<Bell size={28} />}
      />

      <div className="carte">
        <div className="notif-entete">
          <div className="hist-filtres">
            <button
              className={'btn ' + (filtre === 'toutes' ? 'btn-principal' : 'btn-secondaire')}
              onClick={() => setFiltre('toutes')}
            >
              Toutes ({liste.length})
            </button>
            <button
              className={'btn ' + (filtre === 'non_lues' ? 'btn-principal' : 'btn-secondaire')}
              onClick={() => setFiltre('non_lues')}
            >
              Non lues ({nonLues})
            </button>
          </div>
          <button className="btn btn-secondaire" onClick={toutMarquer} disabled={nonLues === 0}>
            Tout marquer comme lu
          </button>
        </div>

        {erreur && <p className="notif-erreur">{erreur}</p>}

        {chargement ? (
          <p className="texte-doux">Chargement…</p>
        ) : affichees.length === 0 ? (
          <p className="texte-doux">
            {filtre === 'non_lues' ? 'Aucune notification non lue.' : 'Aucune notification pour le moment.'}
          </p>
        ) : (
          <div className="notif-liste">
            {affichees.map((n) => (
              <div key={n.id} className={'notif ' + (n.lu ? '' : 'notif-nonlue')}>
                <div className={'notif-icone' + (n.type.endsWith('echoue') || n.type.endsWith('refuse') ? ' notif-icone-alerte' : '')}>
                  {ICONES[n.type] ?? <Bell size={20} />}
                </div>
                <div className="notif-texte">
                  <strong>{n.titre}</strong>
                  <p>{n.message}</p>
                  <span className="texte-doux">{formaterDate(n.date)}</span>
                </div>
                {!n.lu && (
                  <button className="btn btn-secondaire" onClick={() => marquerLue(n.id)}>
                    Marquer comme lu
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
