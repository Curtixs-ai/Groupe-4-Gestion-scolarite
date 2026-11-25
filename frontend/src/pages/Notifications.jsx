import { useState } from 'react'
import { Bell, CreditCard, Clock, Undo2, UserCheck } from 'lucide-react'
import Banniere from '../components/Banniere'
import { notificationsExemples } from '../data/exemples'

const ICONES = {
  paiement: <CreditCard size={20} />,
  rappel: <Clock size={20} />,
  remboursement: <Undo2 size={20} />,
  inscription: <UserCheck size={20} />,
}

export default function Notifications() {
  const [liste, setListe] = useState(notificationsExemples)
  const [filtre, setFiltre] = useState('toutes')

  const nonLues = liste.filter((n) => !n.lu).length
  const affichees = filtre === 'non_lues' ? liste.filter((n) => !n.lu) : liste

  function marquerLue(id) {
    setListe(liste.map((n) => (n.id === id ? { ...n, lu: true } : n)))
  }

  function toutMarquer() {
    setListe(liste.map((n) => ({ ...n, lu: true })))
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

        {affichees.length === 0 ? (
          <p className="texte-doux">Aucune notification.</p>
        ) : (
          <div className="notif-liste">
            {affichees.map((n) => (
              <div key={n.id} className={'notif ' + (n.lu ? '' : 'notif-nonlue')}>
                <div className="notif-icone">{ICONES[n.type]}</div>
                <div className="notif-texte">
                  <strong>{n.titre}</strong>
                  <p>{n.message}</p>
                  <span className="texte-doux">{n.date}</span>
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