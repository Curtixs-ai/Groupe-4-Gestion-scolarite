import { Link, useParams } from 'react-router-dom'
import { GraduationCap, ArrowLeft, Clock } from 'lucide-react'
import Banniere from '../components/Banniere'
import BadgeStatut from '../components/BadgeStatut'
import { enfants, activites, montant, initiales } from '../data/exemples'

export default function DetailsEleve() {
  const { id } = useParams()
  const enfant = enfants.find((e) => e.id === Number(id))

  if (!enfant) {
    return (
      <div>
        <p>Enfant introuvable.</p>
        <Link to="/parent/enfants" className="btn btn-secondaire">
          <ArrowLeft size={16} /> Retour à la liste
        </Link>
      </div>
    )
  }

  return (
    <div>
      <Banniere
        titre="Détails de l'élève"
        sousTitre="Consultez toutes les informations de votre enfant."
        icone={<GraduationCap size={28} />}
      />

      <div className="page-deux-colonnes">
        <div className="carte">
          <div className="avatar avatar-grand">{initiales(enfant)}</div>
          <h2 className="section-titre">
            {enfant.prenom} {enfant.nom} <BadgeStatut statut="actif" />
          </h2>
          <div className="liste-lignes">
            <div className="ligne"><span className="texte-doux">Matricule</span><strong>{enfant.matricule}</strong></div>
            <div className="ligne"><span className="texte-doux">Classe</span><strong>{enfant.classe}</strong></div>
            <div className="ligne"><span className="texte-doux">Statut</span><strong>{enfant.statut === 'nouveau' ? 'Nouvel élève' : 'Ancien élève'}</strong></div>
            <div className="ligne"><span className="texte-doux">Inscrit le</span><strong>{enfant.inscrit_le}</strong></div>
          </div>
        </div>

        <div className="carte">
          <h2 className="section-titre">Résumé des paiements</h2>
          <div className="liste-lignes">
            <div className="ligne"><span className="texte-doux">Total payé</span><strong className="montant-vert">{montant(enfant.paye)}</strong></div>
            <div className="ligne"><span className="texte-doux">Reste à payer</span><strong className="montant-rouge">{montant(enfant.reste)}</strong></div>
            <div className="ligne"><span className="texte-doux">Prochaine échéance</span><strong>{enfant.echeance}</strong></div>
          </div>
          <Link to="/parent/paiements" className="btn btn-principal">Payer</Link>
        </div>
      </div>

      <div className="carte">
        <h2 className="section-titre"><Clock size={20} /> Activités récentes</h2>
        <div className="liste-lignes">
          {activites.map((a) => (
            <div key={a.id} className="ligne">
              <div>
                <strong>{a.titre}</strong>
                <p className="texte-doux">{a.date}</p>
              </div>
              <span className="badge badge-bleu">{a.badge}</span>
            </div>
          ))}
        </div>
      </div>

      <Link to="/parent/enfants" className="btn btn-secondaire">
        <ArrowLeft size={16} /> Retour à la liste
      </Link>
    </div>
  )
}