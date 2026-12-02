import { Link } from 'react-router-dom'
import { Users, Plus, Eye, CreditCard, Info } from 'lucide-react'
import Banniere from '../components/Banniere'
import BadgeStatut from '../components/BadgeStatut'
import { enfants, montant, initiales } from '../data/exemples'

export default function MesEnfants() {
  return (
    <div>
      <Banniere
        titre="Mes enfants"
        sousTitre="Consultez la liste de vos enfants et suivez leurs informations."
        icone={<Users size={28} />}
      />

      <div className="barre-titre">
        <span />
        <Link to="/parent/enfants/ajouter" className="btn btn-principal">
          <Plus size={18} /> Ajouter un enfant
        </Link>
      </div>

      {enfants.length === 0 ? (
        <p className="texte-doux">Vous n'avez pas encore ajouté d'enfant.</p>
      ) : (
        enfants.map((e) => (
          <div key={e.id} className="ligne-enfant">
            <div className="avatar avatar-grand">{initiales(e)}</div>
            <div className="ligne-enfant-infos">
              <strong>{e.prenom} {e.nom}</strong> <BadgeStatut statut="actif" />
              <p>Classe : {e.classe}</p>
              <p>Inscrit le : {e.inscrit_le}</p>
            </div>
            <div className="ligne-enfant-bloc">
              <strong className="montant-vert">{montant(e.paye)}</strong>
              Payé
            </div>
            <div className="ligne-enfant-bloc">
              <strong className="montant-rouge">{montant(e.reste)}</strong>
              Restant
            </div>
            <div className="ligne-enfant-bloc">
              Prochaine échéance
              <strong>{e.echeance}</strong>
            </div>
            <div className="ligne-enfant-actions">
              <Link to={'/parent/enfants/' + e.id} className="btn btn-secondaire btn-petit">
                <Eye size={14} /> Voir détails
              </Link>
              <Link to="/parent/paiements" className="btn btn-principal btn-petit">
                <CreditCard size={14} /> Payer
              </Link>
            </div>
          </div>
        ))
      )}

      <div className="info">
        <Info size={28} />
        <p>Vous pouvez ajouter un nouvel enfant ou consulter les détails de chaque enfant pour suivre sa scolarité et ses paiements.</p>
      </div>
    </div>
  )
}