import { Wallet } from 'lucide-react'
import Banniere from '../components/Banniere'
import { lireTarifs } from '../data/tarifs'
import { montant } from '../data/exemples'

export default function ComptableFrais() {
  const tarifs = lireTarifs()
  const fixes = tarifs.filter((t) => Number(t.scolarite) > 0).length

  const parTranche = (t) => {
    const n = Number(t.tranches)
    return n > 0 ? Math.round(Number(t.scolarite) / n) : 0
  }

  return (
    <div>
      <Banniere
        titre="Frais scolaires"
        sousTitre="Tarifs fixés par l'administrateur (consultation seulement)."
        icone={<Wallet size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Classes au total</span><strong>{tarifs.length}</strong></div>
        <div className="hist-stat"><span>Classes avec tarifs fixés</span><strong>{fixes} / {tarifs.length}</strong></div>
      </div>

      {fixes === 0 && (
        <p className="message-erreur">
          L'administrateur n'a pas encore fixé les tarifs.
        </p>
      )}

      <div className="carte">
        <h2 className="section-titre">Tarifs par classe</h2>
        <p className="texte-doux">
          Seul l'administrateur peut modifier ces montants.
        </p>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Classe</th>
                <th>Inscription</th>
                <th>Réinscription</th>
                <th>Scolarité</th>
                <th>Tranches</th>
                <th>Par tranche</th>
              </tr>
            </thead>
            <tbody>
              {tarifs.map((t) => (
                <tr key={t.classe}>
                  <td>{t.classe}</td>
                  <td>{montant(Number(t.inscription))}</td>
                  <td>{montant(Number(t.reinscription))}</td>
                  <td>{montant(Number(t.scolarite))}</td>
                  <td>{t.tranches}</td>
                  <td>{montant(parTranche(t))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}