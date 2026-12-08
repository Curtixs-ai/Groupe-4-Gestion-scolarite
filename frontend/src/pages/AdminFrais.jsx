import { useState, useEffect } from 'react'
import { Wallet, Save } from 'lucide-react'
import Banniere from '../components/Banniere'
import { lireTarifs, enregistrerTarifs } from '../data/tarifs'
import { montant } from '../data/exemples'
import { lireTarifsApi, enregistrerTarifsApi } from '../services/fraisService'
import ArticlesFrais from '../components/ArticlesFrais'

export default function AdminFrais() {
 const [liste, setListe] = useState([])

useEffect(() => {
  lireTarifsApi().then(setListe).catch(() => setErreur("Impossible de charger les frais."))
}, [])
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [onglet, setOnglet] = useState('scolarite')
  function modifier(cycle, champ, valeur) {
  setSucces('')
  setListe(liste.map((t) => (t.cycle === cycle ? { ...t, [champ]: valeur } : t)))
}

  function enregistrer() {
    const convertie = liste.map((t) => ({
      cycle: t.cycle,
      inscription: Number(t.inscription),
      reinscription: Number(t.reinscription),
      scolarite: Number(t.scolarite),
      tranches: Number(t.tranches),
    }))

    const invalide = convertie.find(
      (t) =>
        [t.inscription, t.reinscription, t.scolarite].some((v) => isNaN(v) || v < 0) ||
        !Number.isInteger(t.tranches) ||
        t.tranches < 1 ||
        t.tranches > 10
    )
    if (invalide) {
      setErreur('Vérifiez le cycle « ' + invalide.cycle + ' » : montants positifs, tranches entre 1 et 10.')
      setSucces('')
      return
    }

   enregistrerTarifsApi(convertie)
  .then(() => {
    setListe(convertie)
    setErreur('')
    setSucces('Les tarifs ont été enregistrés.')
  })
  .catch(() => setErreur("L'enregistrement a échoué."))
  }

  // Montant d'une tranche = scolarité divisée par le nombre de tranches
  const parTranche = (t) => {
    const n = Number(t.tranches)
    return n > 0 ? Math.round(Number(t.scolarite) / n) : 0
  }

  return (
    <div>
      <Banniere
        titre="Frais scolaires"
        sousTitre="Fixez les prix de chaque cycle. Le comptable veillera à leur application."
        icone={<Wallet size={28} />}
      />
      <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
         <button className={'btn ' + (onglet === 'scolarite' ? 'btn-principal' : '')} onClick={() => setOnglet('scolarite')}>Scolarité</button>
         <button className={'btn ' + (onglet === 'generaux' ? 'btn-principal' : '')} onClick={() => setOnglet('generaux')}>Frais généraux</button>
      </div>
      {onglet === 'scolarite' && (
      <div className="carte">
        {erreur && <p className="message-erreur">{erreur}</p>}
        {succes && <p className="message-succes">{succes}</p>}

        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Cycle</th>
                <th>Inscription (FCFA)</th>
                <th>Réinscription (FCFA)</th>
                <th>Scolarité (FCFA)</th>
                <th>Tranches</th>
                <th>Par tranche</th>
              </tr>
            </thead>
            <tbody>
              {liste.map((t) => (
                <tr key={t.cycle}>
                  <td><strong>{t.cycle}</strong></td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.inscription}
                      onChange={(e) => modifier(t.cycle, 'inscription', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.reinscription}
                      onChange={(e) => modifier(t.cycle, 'reinscription', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.scolarite}
                      onChange={(e) => modifier(t.cycle, 'scolarite', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input tarif-petit"
                      type="number"
                      min="1"
                      max="10"
                      value={t.tranches}
                      onChange={(e) => modifier(t.cycle, 'tranches', e.target.value)}
                    />
                  </td>
                  <td>{parTranche(t) === 0 ? 'Non défini' : montant(parTranche(t))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="formulaire-actions">
          <span />
          <button className="btn btn-principal" onClick={enregistrer}>
            <Save size={16} /> Enregistrer les tarifs
          </button>
        </div>
      </div>
      )}

      {onglet === 'generaux' && (
        <div className="carte">
          <ArticlesFrais />
        </div>
      )}
    </div>
  )
}