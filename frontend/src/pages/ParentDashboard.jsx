import Banniere from '../components/Banniere'
import CarteChiffre from '../components/CarteChiffre'
import BadgeStatut from '../components/BadgeStatut'
import { useAuth } from '../context/AuthContext'

const enfants = [
  { id: 1, nom: 'Yao Komlan', classe: '6ème A', paye: '750 000 FCFA', reste: '50 000 FCFA', statut: 'partiel' },
  { id: 2, nom: 'Tessou Grâce', classe: '5ème B', paye: '600 000 FCFA', reste: '100 000 FCFA', statut: 'partiel' },
]

export default function ParentDashboard() {
  const { user } = useAuth()

  return (
    <div>
      <Banniere
        titre={'Bonjour ' + (user?.nom || 'Parent')}
        sousTitre="Bienvenue sur votre espace parent. Suivez la scolarité de vos enfants."
      />

      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <CarteChiffre titre="Mes enfants" valeur={enfants.length} />
        <CarteChiffre titre="Paiements ce mois" valeur="1" />
        <CarteChiffre titre="Notifications" valeur="3" detail="non lues" />
      </div>

      <h2 style={{ marginBottom: 12 }}>Mes enfants</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {enfants.map((e) => (
          <div
            key={e.id}
            style={{
              background: 'white',
              border: '1px solid var(--bordure)',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div>
              <strong>{e.nom}</strong>
              <p style={{ margin: 0, color: 'var(--texte-doux)' }}>{e.classe}</p>
            </div>
            <div>Payé : {e.paye}</div>
            <div>Reste : {e.reste}</div>
            <BadgeStatut statut={e.statut} />
          </div>
        ))}
      </div>
    </div>
  )
}