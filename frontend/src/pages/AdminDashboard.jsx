import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, Wallet } from 'lucide-react'
import Banniere from '../components/Banniere'
import { montant } from '../data/exemples'
import { lireStatistiquesApi } from '../services/StatistiquesService'

export default function AdminDashboard() {
  const [donnees, setDonnees] = useState({ cycles: [], classes: [], paiements: [] })

  useEffect(() => {
    lireStatistiquesApi().then(setDonnees).catch(() => {})
  }, [])

  const { classes, paiements } = donnees
  const eleves = classes.reduce((s, c) => s + c.effectif, 0)
  const total = paiements.reduce((s, p) => s + p.montant, 0)
  const encaisse = paiements.filter((p) => p.statut === 'valide').reduce((s, p) => s + p.montant, 0)
  const taux = total > 0 ? Math.round((encaisse / total) * 100) : 0
  const enAttente = paiements.filter((p) => p.statut === 'en_attente').length
  const echoues = paiements.filter((p) => p.statut === 'echoue').length

  return (
    <div>
      <Banniere
        titre="Tableau de bord administrateur"
        sousTitre="Vue d'ensemble de la gestion de la scolarité."
        icone={<LayoutDashboard size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Élèves inscrits</span><strong>{eleves}</strong></div>
        <div className="hist-stat"><span>Total encaissé</span><strong>{montant(encaisse)}</strong></div>
        <div className="hist-stat"><span>Taux de réussite des paiements</span><strong>{taux} %</strong></div>
        <div className="hist-stat"><span>Classes</span><strong>{classes.length}</strong></div>
      </div>

      <div className="cpt-deux">
        <div className="carte">
          <h2 className="section-titre">À surveiller</h2>
          <div className="liste-lignes">
            <div className="ligne">
              <span>Paiements en attente</span>
              <strong>{enAttente}</strong>
            </div>
            <div className="ligne">
              <span>Paiements échoués</span>
              <strong>{echoues}</strong>
            </div>
          </div>
          <p className="texte-doux">Ces paiements sont suivis par le comptable.</p>
        </div>

        <div className="carte">
          <h2 className="section-titre">Raccourcis</h2>
          <Link to="/admin/frais" className="btn btn-principal">
            <Wallet size={16} /> Fixer les frais
          </Link>
        </div>
      </div>
    </div>
  )
}