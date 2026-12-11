import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, CreditCard, Bell, Eye, History, CalendarClock } from 'lucide-react'
import Banniere from '../components/Banniere'
import CarteChiffre from '../components/CarteChiffre'
import { useAuth } from '../context/AuthContext'
import { parentsApi } from '../services/parents'
import { notificationsApi } from '../services/notifications'
import api from '../services/api'
import { montant, initiales } from '../data/exemples'

export default function ParentDashboard() {
  const { user } = useAuth()
  const [enfants, setEnfants] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [paiements, setPaiements] = useState([])
  const [paiementsOk, setPaiementsOk] = useState(false)
  const [nonLues, setNonLues] = useState(null)

  useEffect(() => {
    parentsApi.enfants()
      .then(({ data }) => setEnfants(data))
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de charger vos enfants.'))
      .finally(() => setChargement(false))

    api.get('/paiements')
      .then(({ data }) => { setPaiements(data); setPaiementsOk(true) })
      .catch(() => setPaiementsOk(false))

    notificationsApi.nonLues()
      .then(({ data }) => setNonLues(data.non_lues))
      .catch(() => setNonLues(null))
  }, [])

  const mois = new Date().toISOString().slice(0, 7)
  const paiementsMois = paiements.filter(
    (p) => p.statut === 'valide' && String(p.date || p.created_at || '').slice(0, 7) === mois
  ).length
  const recents = paiements.slice(0, 3)

  return (
    <div>
      <Banniere
        titre={'Bonjour ' + (user?.prenom || user?.nom || 'Parent')}
        sousTitre="Bienvenue sur votre espace parent. Suivez la scolarité de vos enfants."
      />

      <div className="grille-chiffres">
        <CarteChiffre titre="Mes enfants" valeur={enfants.length} detail="enfant(s)" icone={<Users size={24} />} couleur="bleu" />
        <CarteChiffre titre="Paiements" valeur={paiementsOk ? paiementsMois : '—'} detail="ce mois" icone={<CreditCard size={24} />} couleur="vert" />
        <CarteChiffre titre="Notifications" valeur={nonLues ?? '—'} detail="non lues" icone={<Bell size={24} />} couleur="violet" />
      </div>

      {erreur && <p className="message-erreur">{erreur}</p>}

      <div className="grille-deux">
        <div className="carte">
          <div className="barre-titre">
            <h2 className="section-titre"><Users size={20} /> Mes enfants</h2>
            <Link to="/parent/enfants" className="btn btn-principal btn-petit">Voir tous</Link>
          </div>
          {chargement ? (
            <p className="texte-doux">Chargement...</p>
          ) : enfants.length === 0 ? (
            <p className="texte-doux">Aucun enfant enregistré. <Link to="/parent/enfants/ajouter">Ajouter un enfant</Link></p>
          ) : (
            <div className="liste-flex">
              {enfants.map((e) => (
                <div key={e.id} className="mini-enfant">
                  <div className="avatar avatar-grand">{initiales(e)}</div>
                  <strong>{e.prenom} {e.nom}</strong>
                  <span className="texte-doux">Classe : {e.classe || '—'}</span>
                  <span className="texte-doux">Matricule : {e.matricule}</span>
                  <Link to={`/parent/enfants/${e.id}`} className="btn btn-secondaire btn-petit"><Eye size={14} /> Voir le détail</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="carte">
          <h2 className="section-titre"><History size={20} /> Activités récentes</h2>
          {recents.length === 0 ? (
            <p className="texte-doux">Aucune activité récente.</p>
          ) : (
            recents.map((p) => (
              <div className="ligne" key={p.id}>
                <div>
                  <strong>{p.enfant_prenom} {p.enfant_nom}</strong>
                  <p className="texte-doux">{p.reference} · {p.frais}</p>
                </div>
                <span>{montant(Number(p.montant))}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="carte">
        <h2 className="section-titre"><CalendarClock size={20} /> Prochaines échéances</h2>
        {enfants.length === 0 ? (
          <p className="texte-doux">Aucune échéance disponible.</p>
        ) : (
          enfants.map((e) => (
            <div className="ligne" key={e.id}>
              <div>
                <strong>{e.prenom} {e.nom}</strong>
                <p className="texte-doux">Reste à payer : {e.reste == null ? '—' : montant(e.reste)}</p>
              </div>
              <span>{e.echeance || '—'}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}