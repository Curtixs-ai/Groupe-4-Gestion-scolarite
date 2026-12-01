import { useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { GraduationCap, ArrowLeft, Clock } from 'lucide-react'
import Banniere from '../components/Banniere'
import BadgeStatut from '../components/BadgeStatut'
import { parentsApi } from '../services/parents'
import { montant, initiales } from '../data/exemples'

export default function DetailsEnfant() {
  const { id } = useParams()
  const location = useLocation()
  const [enfant, setEnfant] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    parentsApi.enfant(id).then(({ data }) => setEnfant(data.enfant)).catch((err) => setErreur(err.response?.data?.message || 'Enfant introuvable.')).finally(() => setChargement(false))
  }, [id])

  if (chargement) return <p className="texte-doux">Chargement...</p>
  if (erreur || !enfant) return <div><p className="message-erreur">{erreur || 'Enfant introuvable.'}</p><Link to="/parent/enfants" className="btn btn-secondaire"><ArrowLeft size={16} /> Retour à la liste</Link></div>

  return <div>
    <Banniere titre="Détails de l'élève" sousTitre="Consultez les informations de votre enfant." icone={<GraduationCap size={28} />} />
    {location.state?.message && <p className="message-succes">{location.state.message}</p>}
    <div className="page-deux-colonnes">
      <div className="carte"><div className="avatar avatar-grand">{initiales(enfant)}</div><h2 className="section-titre">{enfant.prenom} {enfant.nom} <BadgeStatut statut="actif" /></h2><div className="liste-lignes">
        <div className="ligne"><span className="texte-doux">Matricule</span><strong>{enfant.matricule}</strong></div>
        <div className="ligne"><span className="texte-doux">Date de naissance</span><strong>{enfant.date_naissance || '—'}</strong></div>
        <div className="ligne"><span className="texte-doux">Classe</span><strong>{enfant.classe || '—'}</strong></div>
        <div className="ligne"><span className="texte-doux">Statut</span><strong>{enfant.statut === 'nouveau' ? 'Nouvel élève' : 'Ancien élève'}</strong></div>
        <div className="ligne"><span className="texte-doux">Inscrit le</span><strong>{enfant.inscrit_le || '—'}</strong></div>
      </div></div>
      <div className="carte"><h2 className="section-titre">Résumé des paiements</h2><div className="liste-lignes">
        <div className="ligne"><span className="texte-doux">Total payé</span><strong className="montant-vert">{enfant.paye == null ? '—' : montant(enfant.paye)}</strong></div>
        <div className="ligne"><span className="texte-doux">Reste à payer</span><strong className="montant-rouge">{enfant.reste == null ? '—' : montant(enfant.reste)}</strong></div>
        <div className="ligne"><span className="texte-doux">Prochaine échéance</span><strong>{enfant.echeance || '—'}</strong></div>
      </div><Link to="/parent/paiements" className="btn btn-principal">Payer</Link></div>
    </div>
    <div className="carte"><h2 className="section-titre"><Clock size={20} /> Activités récentes</h2><p className="texte-doux">Les activités de paiement seront affichées lorsque les modules paiements et historique seront connectés.</p></div>
    <Link to="/parent/enfants" className="btn btn-secondaire"><ArrowLeft size={16} /> Retour à la liste</Link>
  </div>
}
