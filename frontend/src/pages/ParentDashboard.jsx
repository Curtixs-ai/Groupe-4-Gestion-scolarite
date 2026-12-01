import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, CreditCard, Bell, Eye, History, CalendarClock } from 'lucide-react'
import Banniere from '../components/Banniere'
import CarteChiffre from '../components/CarteChiffre'
import { useAuth } from '../context/AuthContext'
import { parentsApi } from '../services/parents'
import { montant, initiales } from '../data/exemples'

export default function ParentDashboard() {
  const { user } = useAuth()
  const [enfants, setEnfants] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  useEffect(() => { parentsApi.enfants().then(({ data }) => setEnfants(data)).catch((err) => setErreur(err.response?.data?.message || 'Impossible de charger vos enfants.')).finally(() => setChargement(false)) }, [])

  return <div>
    <Banniere titre={'Bonjour ' + (user?.prenom || user?.nom || 'Parent')} sousTitre="Bienvenue sur votre espace parent. Suivez la scolarité de vos enfants." />
    <div className="grille-chiffres"><CarteChiffre titre="Mes enfants" valeur={enfants.length} detail="enfant(s)" icone={<Users size={24} />} couleur="bleu" /><CarteChiffre titre="Paiements" valeur="—" detail="données à connecter" icone={<CreditCard size={24} />} couleur="vert" /><CarteChiffre titre="Notifications" valeur="—" detail="données à connecter" icone={<Bell size={24} />} couleur="violet" /></div>
    {erreur && <p className="message-erreur">{erreur}</p>}
    <div className="grille-deux"><div className="carte"><div className="barre-titre"><h2 className="section-titre"><Users size={20} /> Mes enfants</h2><Link to="/parent/enfants" className="btn btn-principal btn-petit">Voir tous</Link></div>
      {chargement ? <p className="texte-doux">Chargement...</p> : enfants.length === 0 ? <p className="texte-doux">Aucun enfant enregistré. <Link to="/parent/enfants/ajouter">Ajouter un enfant</Link></p> : <div className="liste-flex">{enfants.map((e) => <div key={e.id} className="mini-enfant"><div className="avatar avatar-grand">{initiales(e)}</div><strong>{e.prenom} {e.nom}</strong><span className="texte-doux">Classe : {e.classe || '—'}</span><span className="texte-doux">Matricule : {e.matricule}</span><Link to={`/parent/enfants/${e.id}`} className="btn btn-secondaire btn-petit"><Eye size={14} /> Voir le détail</Link></div>)}</div>}
    </div><div className="carte"><h2 className="section-titre"><History size={20} /> Activités récentes</h2><p className="texte-doux">Les paiements et notifications apparaîtront ici après connexion des modules concernés.</p></div></div>
    <div className="carte"><h2 className="section-titre"><CalendarClock size={20} /> Prochaines échéances</h2>{enfants.length === 0 ? <p className="texte-doux">Aucune échéance disponible.</p> : enfants.map((e) => <div className="ligne" key={e.id}><div><strong>{e.prenom} {e.nom}</strong><p className="texte-doux">Reste à payer : {e.reste == null ? '—' : montant(e.reste)}</p></div><span>{e.echeance || '—'}</span></div>)}</div>
  </div>
}
