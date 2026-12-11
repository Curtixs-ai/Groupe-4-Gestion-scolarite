import { useEffect, useState } from 'react'
import { Wallet } from 'lucide-react'
import Banniere from '../components/Banniere'
import { montant } from '../data/exemples'
import { lireTarifsApi } from '../services/fraisService'

export default function ComptableFrais() {
  const [tarifs, setTarifs] = useState([])
  const [erreur, setErreur] = useState('')
  const [charge, setCharge] = useState(false)

  useEffect(() => {
    lireTarifsApi()
      .then(setTarifs)
      .catch(() => setErreur('Impossible de charger les frais.'))
      .finally(() => setCharge(true))
  }, [])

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
        <div className="hist-stat"><span>Cycles au total</span><strong>{tarifs.length}</strong></div>
        <div className="hist-stat"><span>Cycles avec frais fixés</span><strong>{fixes} / {tarifs.length}</strong></div>
      </div>

      {erreur && <p className="message-erreur">{erreur}</p>}
      {charge && !erreur && fixes === 0 && (
        <p className="message-erreur">
          L'administrateur n'a pas encore fixé les tarifs.
        </p>
      )}

      <div className="carte">
        <h2 className="section-titre">Frais par cycle</h2>
        <p className="texte-doux">
          Seul l'administrateur peut modifier ces montants.
        </p>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Cycle</th>
                <th>Inscription</th>
                <th>Réinscription</th>
                <th>Scolarité</th>
                <th>Tranches</th>
                <th>Par tranche</th>
              </tr>
            </thead>
            <tbody>
              {tarifs.map((t) => (
                <tr key={t.cycle}>
                  <td>{t.cycle}</td>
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