import { BarChart3, Printer } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, transactions, montant } from '../data/exemples'

const LIBELLES = { valide: 'Réussis', en_attente: 'En attente', echoue: 'Échoués' }

export default function ComptableStatistiques() {
  const attendu = enfants.reduce((s, e) => s + e.paye + e.reste, 0)
  const encaisse = enfants.reduce((s, e) => s + e.paye, 0)
  const reste = enfants.reduce((s, e) => s + e.reste, 0)
  const taux = attendu > 0 ? Math.round((encaisse / attendu) * 100) : 0

  // Détail par classe
  const nomsClasses = [...new Set(enfants.map((e) => e.classe))]
  const parClasse = nomsClasses.map((c) => {
    const eleves = enfants.filter((e) => e.classe === c)
    const att = eleves.reduce((s, e) => s + e.paye + e.reste, 0)
    const enc = eleves.reduce((s, e) => s + e.paye, 0)
    return {
      classe: c,
      effectif: eleves.length,
      attendu: att,
      encaisse: enc,
      reste: att - enc,
      taux: att > 0 ? Math.round((enc / att) * 100) : 0,
    }
  })

  // Répartition par type de frais (paiements réussis seulement)
  const valides = transactions.filter((t) => t.statut === 'valide')
  const totalValide = valides.reduce((s, t) => s + t.montant, 0)
  const types = [...new Set(valides.map((t) => t.type))]
  const parType = types.map((ty) => {
    const somme = valides.filter((t) => t.type === ty).reduce((s, t) => s + t.montant, 0)
    return { type: ty, somme, part: totalValide > 0 ? Math.round((somme / totalValide) * 100) : 0 }
  })

  // Nombre de paiements par statut
  const parStatut = ['valide', 'en_attente', 'echoue'].map((st) => ({
    statut: st,
    nombre: transactions.filter((t) => t.statut === st).length,
  }))

  return (
    <div>
      <Banniere
        titre="Statistiques"
        sousTitre="Analyse des paiements et du recouvrement des frais."
        icone={<BarChart3 size={28} />}
      />

      <div className="barre-titre">
        <h2 className="section-titre">Vue d'ensemble</h2>
        <button className="btn btn-secondaire btn-petit" onClick={() => window.print()}>
          <Printer size={16} /> Imprimer le rapport
        </button>
      </div>

      <div className="hist-stats">
        <div className="hist-stat"><span>Total attendu</span><strong>{montant(attendu)}</strong></div>
        <div className="hist-stat"><span>Total encaissé</span><strong>{montant(encaisse)}</strong></div>
        <div className="hist-stat"><span>Reste à recevoir</span><strong>{montant(reste)}</strong></div>
        <div className="hist-stat"><span>Taux de recouvrement</span><strong>{taux} %</strong></div>
      </div>

      <div className="carte" style={{ marginBottom: 20 }}>
        <h2 className="section-titre">Recouvrement par classe</h2>
        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr><th>Classe</th><th>Élèves</th><th>Attendu</th><th>Encaissé</th><th>Reste</th><th>Taux</th></tr>
            </thead>
            <tbody>
              {parClasse.map((c) => (
                <tr key={c.classe}>
                  <td>{c.classe}</td>
                  <td>{c.effectif}</td>
                  <td>{montant(c.attendu)}</td>
                  <td>{montant(c.encaisse)}</td>
                  <td>{montant(c.reste)}</td>
                  <td>{c.taux} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cpt-deux">
        <div className="carte">
          <h2 className="section-titre">Répartition par type de frais</h2>
          {parType.length === 0 ? (
            <p className="texte-doux">Aucun paiement réussi.</p>
          ) : (
            parType.map((p) => (
              <div key={p.type} style={{ marginBottom: 12 }}>
                <div className="ligne">
                  <span>{p.type}</span>
                  <strong>{montant(p.somme)} ({p.part} %)</strong>
                </div>
                <div className="cpt-barre">
                  <div className="cpt-barre-remplie" style={{ width: p.part + '%' }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="carte">
          <h2 className="section-titre">Paiements par statut</h2>
          <div className="liste-lignes">
            {parStatut.map((s) => (
              <div className="ligne" key={s.statut}>
                <span className={'hist-statut hist-statut-' + s.statut}>{LIBELLES[s.statut]}</span>
                <strong>{s.nombre}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}