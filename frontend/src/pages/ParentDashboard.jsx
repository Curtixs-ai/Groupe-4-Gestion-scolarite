import { Link } from 'react-router-dom'
import { Users, CreditCard, Bell, Eye, History, CalendarClock } from 'lucide-react'
import Banniere from '../components/Banniere'
import CarteChiffre from '../components/CarteChiffre'
import BadgeStatut from '../components/BadgeStatut'
import { useAuth } from '../context/AuthContext'
import { enfants, activites, montant, initiales } from '../data/exemples'

export default function ParentDashboard() {
  const { user } = useAuth()

  return (
    <div>
      <Banniere
        titre={'Bonjour ' + (user?.nom || 'Parent')}
        sousTitre="Bienvenue sur votre espace parent. Suivez facilement la scolarité de vos enfants."
      />

      <div className="grille-chiffres">
        <CarteChiffre titre="Mes enfants" valeur={enfants.length} detail="enfant(s)" icone={<Users size={24} />} couleur="bleu" />
        <CarteChiffre titre="Paiements" valeur="1" detail="ce mois" icone={<CreditCard size={24} />} couleur="vert" />
        <CarteChiffre titre="Notifications" valeur="3" detail="non lues" icone={<Bell size={24} />} couleur="violet" />
      </div>

      <div className="grille-deux">
        <div className="carte">
          <div className="barre-titre">
            <h2 className="section-titre"><Users size={20} /> Mes enfants</h2>
            <Link to="/parent/enfants" className="btn btn-principal btn-petit">Voir tous</Link>
          </div>
          <div className="liste-flex">
            {enfants.map((e) => (
              <div key={e.id} className="mini-enfant">
                <div className="avatar avatar-grand">{initiales(e)}</div>
                <strong>{e.prenom} {e.nom}</strong>
                <span className="texte-doux">Classe : {e.classe}</span>
                <BadgeStatut statut="actif" />
                <Link to={'/parent/enfants/' + e.id} className="btn btn-secondaire btn-petit">
                  <Eye size={14} /> Voir le détail
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="carte">
          <h2 className="section-titre"><History size={20} /> Activités récentes</h2>
          <div className="liste-lignes">
            {activites.map((a) => (
              <div key={a.id} className="ligne">
                <div>
                  <strong>{a.titre}</strong>
                  <p className="texte-doux">{a.date}</p>
                </div>
                <BadgeStatut statut={a.statut} libelle={a.badge} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="carte">
        <h2 className="section-titre"><CalendarClock size={20} /> Prochaines échéances</h2>
        <div className="liste-lignes">
          {enfants.map((e) => (
            <div key={e.id} className="ligne">
              <div>
                <strong>{e.prenom} {e.nom}</strong>
                <p className="texte-doux">Reste à payer : {montant(e.reste)}</p>
              </div>
              <span>{e.echeance}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}