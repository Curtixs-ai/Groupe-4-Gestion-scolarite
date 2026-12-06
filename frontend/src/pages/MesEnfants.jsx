import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Plus, Eye, CreditCard, Info } from 'lucide-react'
import Banniere from '../components/Banniere'
import BadgeStatut from '../components/BadgeStatut'
import { parentsApi } from '../services/parents'
import { montant, initiales } from '../data/exemples'

export default function MesEnfants() {
  const [enfants, setEnfants] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    parentsApi.enfants().then(({ data }) => setEnfants(data)).catch((err) => setErreur(err.response?.data?.message || 'Impossible de charger vos enfants.')).finally(() => setChargement(false))
  }, [])

  return <div>
    <Banniere titre="Mes enfants" sousTitre="Consultez la liste de vos enfants et leurs inscriptions." icone={<Users size={28} />} />
    <div className="barre-titre"><span /> <Link to="/parent/enfants/ajouter" className="btn btn-principal"><Plus size={18} /> Ajouter un enfant</Link></div>
    {chargement && <p className="texte-doux">Chargement de vos enfants...</p>}
    {erreur && <p className="message-erreur">{erreur}</p>}
    {!chargement && !erreur && enfants.length === 0 && <p className="texte-doux">Vous n'avez pas encore ajouté d'enfant.</p>}
    {!chargement && enfants.map((e) => <div key={e.id} className="ligne-enfant">
      <div className="avatar avatar-grand">{initiales(e)}</div>
      <div className="ligne-enfant-infos"><strong>{e.prenom} {e.nom}</strong> <BadgeStatut statut="actif" /><p>Matricule : {e.matricule}</p><p>Classe : {e.classe || 'Non définie'}</p><p>Inscrit le : {e.inscrit_le || '—'}</p></div>
      <div className="ligne-enfant-bloc"><strong className="montant-vert">{e.paye == null ? '—' : montant(e.paye)}</strong>Payé</div>
      <div className="ligne-enfant-bloc"><strong className="montant-rouge">{e.reste == null ? '—' : montant(e.reste)}</strong>Restant</div>
      <div className="ligne-enfant-bloc">Prochaine échéance<strong>{e.echeance || '—'}</strong></div>
      <div className="ligne-enfant-actions"><Link to={`/parent/enfants/${e.id}`} className="btn btn-secondaire btn-petit"><Eye size={14} /> Voir détails</Link><Link to="/parent/paiements" className="btn btn-principal btn-petit"><CreditCard size={14} /> Payer</Link></div>
    </div>)}
    <div className="info"><Info size={28} /><p>Le matricule de chaque enfant est généré automatiquement lors de son inscription.</p></div>
  </div>
}
