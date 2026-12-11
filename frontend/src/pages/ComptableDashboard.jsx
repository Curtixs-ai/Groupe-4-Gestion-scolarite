import { useEffect, useState } from 'react'
import { LayoutDashboard } from 'lucide-react'
import Banniere from '../components/Banniere'
import api from '../services/api'

const fcfa = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n ?? 0))} FCFA`

// Liste de barres horizontales (même style que les barres du projet)
function Barres({ titre, lignes, cle }) {
  const max = Math.max(1, ...lignes.map((l) => l.total))
  return (
    <div className="carte">
      <h2 className="section-titre">{titre}</h2>
      {lignes.length === 0 && <p className="texte-doux">Aucune donnée.</p>}
      {lignes.map((l) => (
        <div key={l[cle]} style={{ marginBottom: 10 }}>
          <div className="ligne" style={{ padding: 0, border: 'none' }}>
            <span>{l[cle]}</span>
            <strong>{fcfa(l.total)}</strong>
          </div>
          <div className="cpt-barre" style={{ height: 8, margin: '4px 0 0' }}>
            <div className="cpt-barre-remplie" style={{ width: `${(l.total / max) * 100}%`, background: 'var(--bleu)' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ComptableDashboard() {
  const [filtres, setFiltres] = useState({ debut: '', fin: '', granularite: 'month', classe_id: '' })
  const [data, setData] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''))
    setChargement(true)
    setErreur('')
    api
      .get('/comptable/dashboard', { params })
      .then((res) => setData(res.data))
      .catch((e) =>
        setErreur(e.response?.status === 403 ? 'Accès réservé au comptable.' : 'Impossible de charger le tableau de bord.')
      )
      .finally(() => setChargement(false))
  }, [filtres])

  const set = (k) => (e) => setFiltres((f) => ({ ...f, [k]: e.target.value }))
  const s = data?.synthese

  return (
    <div>
      <Banniere
        titre="Tableau de bord"
        sousTitre="Vue d'ensemble des paiements et des frais scolaires."
        icone={<LayoutDashboard size={28} />}
      />

      <div className="carte hist-filtres">
        <label className="champ">Du
          <input type="date" value={filtres.debut} onChange={set('debut')} />
        </label>
        <label className="champ">Au
          <input type="date" value={filtres.fin} onChange={set('fin')} />
        </label>
        <label className="champ">Période
          <select value={filtres.granularite} onChange={set('granularite')}>
            <option value="day">Jour</option>
            <option value="week">Semaine</option>
            <option value="month">Mois</option>
            <option value="year">Année</option>
          </select>
        </label>
        <label className="champ">Classe
          <select value={filtres.classe_id} onChange={set('classe_id')}>
            <option value="">Toutes</option>
            {(data?.classes ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.nom}</option>
            ))}
          </select>
        </label>
        {chargement && <span className="texte-doux">Chargement…</span>}
      </div>

      {erreur && <p className="message-erreur">{erreur}</p>}

      {s && (
        <>
          <div className="hist-stats">
            <div className="hist-stat"><span>Total encaissé</span><strong className="montant-vert">{fcfa(s.total_encaisse)}</strong></div>
            <div className="hist-stat"><span>Total remboursé</span><strong>{fcfa(s.total_rembourse)}</strong></div>
            <div className="hist-stat"><span>Encaissé net</span><strong>{fcfa(s.encaisse_net)}</strong></div>
            <div className="hist-stat">
              <span>Taux de recouvrement</span>
              <strong>{s.taux_recouvrement_pct == null ? '—' : `${s.taux_recouvrement_pct} %`}</strong>
            </div>
            <div className="hist-stat"><span>Élèves à jour</span><strong className="montant-vert">{s.eleves_a_jour}</strong></div>
            <div className="hist-stat"><span>Élèves en retard</span><strong className="montant-rouge">{s.eleves_en_retard}</strong></div>
          </div>

          {s.taux_recouvrement_pct != null && (
            <div className="carte" style={{ marginBottom: 20 }}>
              <h2 className="section-titre">Progression des encaissements</h2>
              <div className="cpt-barre">
                <div className="cpt-barre-remplie" style={{ width: `${Math.min(100, s.taux_recouvrement_pct)}%` }} />
              </div>
              <p className="texte-doux">{s.taux_recouvrement_pct} % des montants échus sont encaissés.</p>
            </div>
          )}

          <div className="grille-deux">
            <Barres titre="Encaissé par période" lignes={data.encaisse_par_periode} cle="periode" />
            <Barres titre="Encaissé par classe" lignes={data.encaisse_par_classe} cle="classe" />
            <Barres titre="Encaissé par type de frais" lignes={data.encaisse_par_type_frais} cle="type_frais" />
          </div>

          <div className="carte">
            <h2 className="section-titre">Élèves en retard de paiement</h2>
            <div className="hist-tableau-conteneur">
              <table className="hist-table">
                <thead>
                  <tr><th>Élève</th><th>Classe</th><th>Dû échu</th><th>Payé (net)</th><th>Reste à payer</th></tr>
                </thead>
                <tbody>
                  {data.eleves_en_retard.map((e) => (
                    <tr key={e.inscription_id}>
                      <td>{e.nom} {e.prenom}</td>
                      <td>{e.classe}</td>
                      <td>{fcfa(e.du_echu)}</td>
                      <td>{fcfa(e.net_paye)}</td>
                      <td className="montant-rouge"><strong>{fcfa(e.reste_a_payer)}</strong></td>
                    </tr>
                  ))}
                  {data.eleves_en_retard.length === 0 && (
                    <tr><td colSpan={5} className="texte-doux">Aucun retard.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}