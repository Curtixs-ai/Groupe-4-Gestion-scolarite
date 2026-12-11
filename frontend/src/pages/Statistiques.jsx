import { useState, useEffect } from 'react'
import { BarChart3, Users, CheckCircle, Clock, XCircle, Printer, Download, RefreshCw } from 'lucide-react'
import Banniere from '../components/Banniere'
import { montant } from '../data/exemples'
import { lireStatistiquesApi } from '../services/StatistiquesService'

const MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
const PERIODES = [
  { nb: 6, libelle: '6 mois' },
  { nb: 12, libelle: '1 an' },
  { nb: 24, libelle: '2 ans' },
]
const TYPES = [
  { id: 'scolarite', nom: 'Frais de scolarité', couleur: 'var(--bleu)' },
  { id: 'inscription', nom: "Frais d'inscription", couleur: 'var(--vert)' },
  { id: 'general', nom: 'Frais généraux', couleur: 'var(--orange)' },
]

const maintenant = new Date()
const COURANT = (maintenant.getFullYear() - 2025) * 12 + maintenant.getMonth() + 1

const libelleMois = (m) => MOIS[(11 + m) % 12] + ' ' + (2024 + Math.floor((11 + m) / 12))
const somme = (liste) => liste.reduce((s, p) => s + p.montant, 0)
const estValide = (p) => p.statut === 'valide'
const compact = (n) =>
  n >= 1000000 ? (n / 1000000).toFixed(1).replace('.', ',') + ' M' : Math.round(n / 1000) + ' k'
const taux = (liste) => {
  const total = somme(liste)
  return total ? Math.round((somme(liste.filter(estValide)) / total) * 100) : 0
}

export default function Statistiques() {
  const [nbMois, setNbMois] = useState(12)
  const [moisChoisi, setMoisChoisi] = useState(COURANT)
  const [donnees, setDonnees] = useState({ cycles: [], classes: [], paiements: [] })
  const cyclesExemples = donnees.cycles
  const classesStats = donnees.classes
  const paiementsStats = donnees.paiements

  const charger = () => lireStatistiquesApi().then(setDonnees).catch(() => {})
  useEffect(() => { charger() }, [])
  // Choix en cours dans les listes, et filtres réellement appliqués (bouton Actualiser)
  const [classeSel, setClasseSel] = useState('')
  const [typeSel, setTypeSel] = useState('')
  const [filtres, setFiltres] = useState({ classe: '', type: '' })
  const [misAJour, setMisAJour] = useState(new Date())

  const actualiser = () => {
    setFiltres({ classe: classeSel, type: typeSel })
    setMisAJour(new Date())
    charger()
  }

  const lignes = paiementsStats.filter(
    (p) => (!filtres.classe || p.classe === filtres.classe) && (!filtres.type || p.type === filtres.type)
  )
  const valides = lignes.filter(estValide)
  const compter = (statut) => lignes.filter((p) => p.statut === statut).length
  const eleves = classesStats
    .filter((c) => !filtres.classe || c.nom === filtres.classe)
    .reduce((s, c) => s + c.effectif, 0)
  const encaisse = somme(valides)

  // Évolution : montants encaissés par mois
  const mois = Array.from({ length: nbMois }, (_, i) => {
    const m = COURANT - nbMois + 1 + i
    const duMois = valides.filter((p) => p.mois === m)
    return { m, total: somme(duMois), nb: duMois.length }
  })
  const max = Math.max(...mois.map((x) => x.total), 1)
  const choisi = mois.find((x) => x.m === moisChoisi) || mois[mois.length - 1]

  // Répartition des montants encaissés par type de frais
  const parType = TYPES.map((t) => ({ ...t, total: somme(valides.filter((p) => p.type === t.id)) }))
  let cumul = 0
  const segments = parType.map((t) => {
    const part = encaisse ? (t.total / encaisse) * 100 : 0
    const morceau = t.couleur + ' ' + cumul + '% ' + (cumul + part) + '%'
    cumul += part
    return morceau
  })
  const donut = encaisse ? 'conic-gradient(' + segments.join(', ') + ')' : 'var(--bordure)'

  // Recouvrement (ne dépend que du type de frais)
  const lignesType = paiementsStats.filter((p) => !filtres.type || p.type === filtres.type)
  const parCycle = cyclesExemples.map((c) => {
    const l = lignesType.filter((p) => p.cycle === c.nom)
    return { nom: c.nom, taux: taux(l), encaisse: somme(l.filter(estValide)), attendu: somme(l) }
  })
  const top = classesStats
    .map((c) => ({ classe: c.nom, taux: taux(lignesType.filter((p) => p.classe === c.nom)) }))
    .sort((a, b) => b.taux - a.taux)
    .slice(0, 5)

  const exporter = () => {
    const entete = 'Mois;Classe;Type de frais;Montant (FCFA);Statut'
    const rangs = lignes.map((p) => [libelleMois(p.mois), p.classe, p.type, p.montant, p.statut].join(';'))
    const blob = new Blob(['\uFEFF' + [entete, ...rangs].join('\n')], { type: 'text/csv;charset=utf-8' })
    const lien = document.createElement('a')
    lien.href = URL.createObjectURL(blob)
    lien.download = 'statistiques-paiements.csv'
    lien.click()
    URL.revokeObjectURL(lien.href)
  }

  return (
    <div>
      <Banniere
        titre="Statistiques"
        sousTitre="Analysez les paiements de votre établissement."
        icone={<BarChart3 size={28} />}
      />

      <div className="sta-filtres">
        <select value={classeSel} onChange={(e) => setClasseSel(e.target.value)}>
          <option value="">Classe : toutes les classes</option>
          {cyclesExemples.map((c) =>
            c.classes.map((cl) => <option key={c.nom + cl} value={cl}>{cl}</option>)
          )}
        </select>
        <select value={typeSel} onChange={(e) => setTypeSel(e.target.value)}>
          <option value="">Type de frais : tous les frais</option>
          {TYPES.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
        </select>
        <span className="sta-maj">
          Mis à jour à {misAJour.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </span>
        <button className="sta-btn" onClick={actualiser}>
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      <div className="sta-chiffres">
        <div className="sta-chiffre bleu"><Users size={26} /><div><span>Total d'élèves</span><strong>{eleves}</strong></div></div>
        <div className="sta-chiffre vert"><CheckCircle size={26} /><div><span>Paiements réussis</span><strong>{compter('valide')}</strong></div></div>
        <div className="sta-chiffre orange"><Clock size={26} /><div><span>Paiements en attente</span><strong>{compter('en_attente')}</strong></div></div>
        <div className="sta-chiffre rouge"><XCircle size={26} /><div><span>Paiements échoués</span><strong>{compter('echoue')}</strong></div></div>
      </div>

      <div className="sta-ligne">
        <section className="sta-carte">
          <div className="sta-entete">
            <h2>Montants encaissés par mois</h2>
            <div className="sta-periodes">
              {PERIODES.map((p) => (
                <button key={p.nb} className={nbMois === p.nb ? 'actif' : ''} onClick={() => setNbMois(p.nb)}>
                  {p.libelle}
                </button>
              ))}
            </div>
          </div>
          <div className="sta-barres">
            {mois.map((x) => (
              <button
                key={x.m}
                className={'sta-barre-col' + (x.m === choisi.m ? ' choisi' : '')}
                title={libelleMois(x.m) + ' : ' + montant(x.total)}
                onClick={() => setMoisChoisi(x.m)}
              >
                <span className="sta-barre-valeur">{compact(x.total)}</span>
                <div className="sta-barre" style={{ height: (x.total / max) * 100 + '%' }} />
                <span className="sta-barre-mois">{MOIS[(11 + x.m) % 12]}</span>
              </button>
            ))}
          </div>
          <p className="sta-detail">
            <strong>{libelleMois(choisi.m)}</strong> : {montant(choisi.total)} encaissés, {choisi.nb} paiements réussis
          </p>
        </section>

        <section className="sta-carte">
          <h2>Répartition par type de frais</h2>
          <div className="sta-donut-zone">
            <div className="sta-donut" style={{ background: donut }}>
              <div className="sta-donut-centre"><strong>{compact(encaisse)}</strong><span>FCFA encaissés</span></div>
            </div>
            <ul className="sta-legende">
              {parType.map((t) => (
                <li key={t.id}>
                  <i style={{ background: t.couleur }} />
                  {t.nom} <b>{encaisse ? Math.round((t.total / encaisse) * 100) : 0}%</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="sta-ligne trois">
        <section className="sta-carte">
          <h2>Recouvrement par cycle</h2>
          {parCycle.map((c) => (
            <div key={c.nom} className="sta-cycle">
              <div className="sta-cycle-haut">
                <span>{c.nom}</span><b>{c.taux}%</b>
              </div>
              <div className="sta-top-piste"><div style={{ width: c.taux + '%' }} /></div>
              <small>{montant(c.encaisse)} sur {montant(c.attendu)}</small>
            </div>
          ))}
        </section>

        <section className="sta-carte">
          <h2>Top 5 des classes (recouvrement)</h2>
          {top.map((c, i) => (
            <div key={c.classe} className="sta-top">
              <span className="sta-rang">{i + 1}</span>
              <span className="sta-top-nom">{c.classe}</span>
              <div className="sta-top-piste"><div style={{ width: c.taux + '%' }} /></div>
              <b>{c.taux}%</b>
            </div>
          ))}
        </section>

        <section className="sta-carte">
          <h2>Rapport rapide</h2>
          <div className="sta-rapports">
            <button onClick={exporter}><Download size={20} />Exporter<small>Fichier CSV (Excel)</small></button>
            <button onClick={() => window.print()}><Printer size={20} />Imprimer<small>La page</small></button>
          </div>
        </section>
      </div>
    </div>
  )
}