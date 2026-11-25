import { LayoutDashboard } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, transactions, demandes, montant } from '../data/exemples'
import { lireTarifs } from '../data/tarifs'

const LIBELLES = { valide: 'Réussi', en_attente: 'En attente', echoue: 'Échoué' }

export default function ComptableDashboard() {
  // Chiffres calculés à partir des élèves
  const attendu = enfants.reduce((somme, e) => somme + e.paye + e.reste, 0)
  const encaisse = enfants.reduce((somme, e) => somme + e.paye, 0)
  const reste = enfants.reduce((somme, e) => somme + e.reste, 0)
  const taux = attendu > 0 ? Math.round((encaisse / attendu) * 100) : 0

  const paiementsEnAttente = transactions.filter((t) => t.statut === 'en_attente').length
  const demandesEnAttente = demandes.filter((d) => d.statut === 'en_attente').length

  // Tarifs fixés par l'administrateur
  const tarifs = lireTarifs()
  const classesAvecTarif = tarifs.filter((t) => Number(t.scolarite) > 0).length

  const nomEnfant = (id) => {
    const e = enfants.find((x) => x.id === id)
    return e ? e.prenom + ' ' + e.nom : ''
  }

  // Élèves qui doivent encore de l'argent, du plus grand reste au plus petit
  const enRetard = enfants.filter((e) => e.reste > 0).sort((a, b) => b.reste - a.reste)

  return (
    <div>
      <Banniere
        titre="Tableau de bord"
        sousTitre="Vue d'ensemble des paiements et des frais scolaires."
        icone={<LayoutDashboard size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Total attendu</span><strong>{montant(attendu)}</strong></div>
        <div className="hist-stat"><span>Total encaissé</span><strong>{montant(encaisse)}</strong></div>
        <div className="hist-stat"><span>Reste à recevoir</span><strong>{montant(reste)}</strong></div>
        <div className="hist-stat"><span>Taux de recouvrement</span><strong>{taux} %</strong></div>
      </div>

      <div className="carte">
        <h2 className="section-titre">Progression des encaissements</h2>
        <div className="cpt-barre">
          <div className="cpt-barre-remplie" style={{ width: taux + '%' }} />
        </div>
        <p className="texte-doux">{montant(encaisse)} encaissés sur {montant(attendu)} attendus.</p>
      </div>

      <div className="hist-stats">
        <div className="hist-stat"><span>Paiements en attente</span><strong>{paiementsEnAttente}</strong></div>
        <div className="hist-stat"><span>Remboursements à traiter</span><strong>{demandesEnAttente}</strong></div>
        <div className="hist-stat">
          <span>Classes avec tarifs fixés</span>
          <strong>{classesAvecTarif} / {tarifs.length}</strong>
        </div>
      </div>

      {classesAvecTarif === 0 && (
        <p className="message-erreur">
          L'administrateur n'a pas encore fixé les tarifs. Les frais ne peuvent pas être appliqués.
        </p>
      )}

      <div className="cpt-deux">
        <div className="carte">
          <h2 className="section-titre">Derniers paiements</h2>
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr><th>Référence</th><th>Élève</th><th>Montant</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.reference}</td>
                    <td>{nomEnfant(t.enfant_id)}</td>
                    <td>{montant(t.montant)}</td>
                    <td>
                      <span className={'hist-statut hist-statut-' + t.statut}>{LIBELLES[t.statut]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="carte">
          <h2 className="section-titre">Élèves avec un reste à payer</h2>
          {enRetard.length === 0 ? (
            <p className="texte-doux">Tous les élèves sont à jour.</p>
          ) : (
            <div className="hist-tableau-conteneur">
              <table className="hist-table">
                <thead>
                  <tr><th>Élève</th><th>Classe</th><th>Reste</th></tr>
                </thead>
                <tbody>
                  {enRetard.map((e) => (
                    <tr key={e.id}>
                      <td>{e.prenom} {e.nom}</td>
                      <td>{e.classe}</td>
                      <td>{montant(e.reste)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}