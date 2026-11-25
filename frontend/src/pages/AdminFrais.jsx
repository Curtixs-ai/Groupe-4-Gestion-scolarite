import { useState } from 'react'
import { Wallet, Save } from 'lucide-react'
import Banniere from '../components/Banniere'
import { lireTarifs, enregistrerTarifs } from '../data/tarifs'
import { montant } from '../data/exemples'

export default function AdminFrais() {
  const [liste, setListe] = useState(lireTarifs)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  function modifier(classe, champ, valeur) {
    setSucces('')
    setListe(liste.map((t) => (t.classe === classe ? { ...t, [champ]: valeur } : t)))
  }

  function enregistrer() {
    const convertie = liste.map((t) => ({
      classe: t.classe,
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
      setErreur('Vérifiez la classe « ' + invalide.classe + ' » : montants positifs, tranches entre 1 et 10.')
      setSucces('')
      return
    }

    enregistrerTarifs(convertie)
    setListe(convertie)
    setErreur('')
    setSucces('Les tarifs ont été enregistrés.')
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
        sousTitre="Fixez les prix de chaque classe. Le comptable veillera à leur application."
        icone={<Wallet size={28} />}
      />

      <div className="carte">
        {erreur && <p className="message-erreur">{erreur}</p>}
        {succes && <p className="message-succes">{succes}</p>}

        <div className="hist-tableau-conteneur">
          <table className="hist-table">
            <thead>
              <tr>
                <th>Classe</th>
                <th>Inscription (FCFA)</th>
                <th>Réinscription (FCFA)</th>
                <th>Scolarité (FCFA)</th>
                <th>Tranches</th>
                <th>Par tranche</th>
              </tr>
            </thead>
            <tbody>
              {liste.map((t) => (
                <tr key={t.classe}>
                  <td><strong>{t.classe}</strong></td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.inscription}
                      onChange={(e) => modifier(t.classe, 'inscription', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.reinscription}
                      onChange={(e) => modifier(t.classe, 'reinscription', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input"
                      type="number"
                      min="0"
                      value={t.scolarite}
                      onChange={(e) => modifier(t.classe, 'scolarite', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="tarif-input tarif-petit"
                      type="number"
                      min="1"
                      max="10"
                      value={t.tranches}
                      onChange={(e) => modifier(t.classe, 'tranches', e.target.value)}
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
    </div>
  )
}