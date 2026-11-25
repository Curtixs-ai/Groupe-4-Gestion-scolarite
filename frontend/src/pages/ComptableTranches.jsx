import { CalendarClock } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, tranches, montant } from '../data/exemples'

const LIBELLES = { a_payer: 'À payer', payee: 'Payée' }
const STYLES = { a_payer: 'en_attente', payee: 'valide' }

export default function ComptableTranches() {
  const eleve = (id) => enfants.find((e) => e.id === id)

  const aPayer = tranches.filter((t) => t.statut === 'a_payer')
  const totalRestant = aPayer.reduce((s, t) => s + t.montant, 0)

  return (
    <div>
      <Banniere
        titre="Tranches de paiement"
        sousTitre="Suivi des tranches des élèves (consultation seulement)."
        icone={<CalendarClock size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Tranches au total</span><strong>{tranches.length}</strong></div>
        <div className="hist-stat"><span>Tranches à payer</span><strong>{aPayer.length}</strong></div>
        <div className="hist-stat"><span>Montant restant</span><strong>{montant(totalRestant)}</strong></div>
      </div>

      <div className="carte">
        <h2 className="section-titre">Liste des tranches</h2>
        <p className="texte-doux">
          Les montants et le nombre de tranches sont fixés par l'administrateur.
        </p>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Élève</th><th>Classe</th><th>Tranche</th>
                <th>Montant</th><th>Échéance</th><th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {tranches.map((t) => {
                const e = eleve(t.enfant_id)
                return (
                  <tr key={t.id}>
                    <td>{e ? e.prenom + ' ' + e.nom : ''}</td>
                    <td>{e ? e.classe : ''}</td>
                    <td>{t.libelle}</td>
                    <td>{montant(t.montant)}</td>
                    <td>{t.echeance}</td>
                    <td>
                      <span className={'hist-statut hist-statut-' + STYLES[t.statut]}>
                        {LIBELLES[t.statut] || t.statut}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}