import { Link } from 'react-router-dom'
import { LayoutDashboard, Wallet } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, transactions, demandes, montant } from '../data/exemples'
import { lireTarifs } from '../data/tarifs'

export default function AdminDashboard() {
  const attendu = enfants.reduce((s, e) => s + e.paye + e.reste, 0)
  const encaisse = enfants.reduce((s, e) => s + e.paye, 0)
  const taux = attendu > 0 ? Math.round((encaisse / attendu) * 100) : 0

  const paiementsEnAttente = transactions.filter((t) => t.statut === 'en_attente').length
  const demandesEnAttente = demandes.filter((d) => d.statut === 'en_attente').length

  const tarifs = lireTarifs()
  const classesFixees = tarifs.filter((t) => Number(t.scolarite) > 0).length

  return (
    <div>
      <Banniere
        titre="Tableau de bord administrateur"
        sousTitre="Vue d'ensemble de la gestion de la scolarité."
        icone={<LayoutDashboard size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Élèves inscrits</span><strong>{enfants.length}</strong></div>
        <div className="hist-stat"><span>Total encaissé</span><strong>{montant(encaisse)}</strong></div>
        <div className="hist-stat"><span>Taux de recouvrement</span><strong>{taux} %</strong></div>
        <div className="hist-stat">
          <span>Classes avec tarifs fixés</span>
          <strong>{classesFixees} / {tarifs.length}</strong>
        </div>
      </div>

      {classesFixees === 0 && (
        <p className="message-erreur">
          Aucun tarif n'est fixé. Les parents ne peuvent pas encore payer.
        </p>
      )}

      <div className="cpt-deux">
        <div className="carte">
          <h2 className="section-titre">À surveiller</h2>
          <div className="liste-lignes">
            <div className="ligne">
              <span>Paiements en attente</span>
              <strong>{paiementsEnAttente}</strong>
            </div>
            <div className="ligne">
              <span>Remboursements à traiter</span>
              <strong>{demandesEnAttente}</strong>
            </div>
          </div>
          <p className="texte-doux">Ces demandes sont traitées par le comptable.</p>
        </div>

        <div className="carte">
          <h2 className="section-titre">Raccourcis</h2>
          <Link to="/admin/frais" className="btn btn-principal">
            <Wallet size={16} /> Fixer les frais scolaires
          </Link>
        </div>
      </div>
    </div>
  )
}