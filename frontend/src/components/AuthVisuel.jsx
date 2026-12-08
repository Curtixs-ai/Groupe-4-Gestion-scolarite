import { Users, Bell, ShieldCheck, CreditCard, Wallet, RotateCcw } from 'lucide-react'

const AVANTAGES = {
  parent: [
    { icone: <Users size={20} />, titre: 'Suivez vos enfants', detail: 'Classe, paiements, résultats…' },
    { icone: <Bell size={20} />, titre: 'Recevez des notifications', detail: 'Rappels et informations importantes' },
    { icone: <ShieldCheck size={20} />, titre: 'Gérez vos démarches', detail: 'Réinscription, remboursement…' },
  ],
  personnel: [
    { icone: <CreditCard size={20} />, titre: 'Suivez les paiements', detail: 'Transactions, soldes, historique' },
    { icone: <Wallet size={20} />, titre: 'Gérez les frais', detail: 'Frais, tranches et frais généraux' },
    { icone: <RotateCcw size={20} />, titre: 'Traitez les remboursements', detail: 'Validation et suivi des demandes' },
  ],
}

// Panneau de gauche des pages de connexion (image + avantages)
export default function AuthVisuel({ titre, accent, texte, variante = 'parent' }) {
  return (
    <aside className={'auth-visuel' + (variante === 'personnel' ? ' auth-visuel-personnel' : '')}>
      <h2 className="auth-titre">{titre} <span>{accent}</span></h2>
      <p>{texte}</p>
      <ul className="auth-avantages">
        {AVANTAGES[variante].map((a) => (
          <li key={a.titre}>
            <span className="puce">{a.icone}</span>
            <span>
              <strong>{a.titre}</strong>
              <small>{a.detail}</small>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}