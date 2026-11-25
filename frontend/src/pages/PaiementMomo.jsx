import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Smartphone, Check, X, Loader, Printer } from 'lucide-react'
import Banniere from '../components/Banniere'
import { enfants, tranches, montant } from '../data/exemples'

const OPERATEURS = ['MTN', 'Moov Africa', 'Celtiis']

function genererReference() {
  const d = new Date()
  const jour = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
  return 'EDG' + jour + '-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0')
}

export default function PaiementMomo() {
  const [etape, setEtape] = useState(1) // 1 détails, 2 en cours, 3 résultat
  const [enfantId, setEnfantId] = useState(enfants[0].id)
  const [trancheId, setTrancheId] = useState('')
  const [operateur, setOperateur] = useState('MTN')
  const [numero, setNumero] = useState('')
  const [erreur, setErreur] = useState('')
  const [resultat, setResultat] = useState(null) // { statut, reference }

  const enfant = enfants.find((e) => e.id === Number(enfantId))
  const tranchesEnfant = tranches.filter(
    (t) => t.enfant_id === Number(enfantId) && t.statut === 'a_payer'
  )
  const tranche = tranchesEnfant.find((t) => t.id === Number(trancheId))

  // Étape 2 : on simule l'attente de la validation sur le téléphone
  useEffect(() => {
    if (etape !== 2) return
    const minuteur = setTimeout(() => {
      const echoue = numero.endsWith('0') // simulation : un numéro finissant par 0 échoue
      setResultat({ statut: echoue ? 'echoue' : 'valide', reference: genererReference() })
      setEtape(3)
    }, 2500)
    return () => clearTimeout(minuteur)
  }, [etape, numero])

  function changerEnfant(e) {
    setEnfantId(e.target.value)
    setTrancheId('')
  }

  function payer(e) {
    e.preventDefault()
    const chiffres = numero.replace(/\s/g, '')
    if (!tranche) return setErreur('Choisissez une tranche à payer.')
    if (!/^\d{8,10}$/.test(chiffres)) {
      return setErreur('Entrez un numéro Mobile Money valide (8 à 10 chiffres).')
    }
    setErreur('')
    setNumero(chiffres)
    setEtape(2)
  }

  function recommencer() {
    setResultat(null)
    setEtape(1)
  }

  return (
    <div>
      <Banniere
        titre="Paiement Mobile Money"
        sousTitre="Effectuez facilement le paiement des frais scolaires."
        icone={<Smartphone size={28} />}
      />

      <div className="etapes">
        <div className={'etape ' + (etape === 1 ? 'etape-active' : '')}>
          <span className="etape-numero">1</span> Détails du paiement
        </div>
        <div className="etape-trait" />
        <div className={'etape ' + (etape === 2 ? 'etape-active' : '')}>
          <span className="etape-numero">2</span> Paiement
        </div>
        <div className="etape-trait" />
        <div className={'etape ' + (etape === 3 ? 'etape-active' : '')}>
          <span className="etape-numero">3</span> Confirmation
        </div>
      </div>

      {etape === 1 && (
        <div className="page-deux-colonnes">
          <form className="carte" onSubmit={payer}>
            <h2 className="section-titre">Votre paiement</h2>
            {erreur && <p className="message-erreur">{erreur}</p>}

            <div className="formulaire-grille">
              <label className="champ">
                Enfant *
                <select value={enfantId} onChange={changerEnfant}>
                  {enfants.map((e) => (
                    <option key={e.id} value={e.id}>{e.prenom} {e.nom} ({e.classe})</option>
                  ))}
                </select>
              </label>
              <label className="champ">
                Tranche à payer *
                <select value={trancheId} onChange={(e) => setTrancheId(e.target.value)}>
                  <option value="">Choisir une tranche</option>
                  {tranchesEnfant.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.libelle} : {montant(t.montant)} (échéance {t.echeance})
                    </option>
                  ))}
                </select>
              </label>
              <div className="champ">
                <span>Opérateur *</span>
                <div className="choix">
                  {OPERATEURS.map((o) => (
                    <label key={o}>
                      <input
                        type="radio"
                        name="operateur"
                        value={o}
                        checked={operateur === o}
                        onChange={() => setOperateur(o)}
                      />
                      {o}
                    </label>
                  ))}
                </div>
              </div>
              <label className="champ">
                Numéro Mobile Money *
                <input
                  placeholder="Ex. : 97912345"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                />
              </label>
            </div>

            {tranchesEnfant.length === 0 && (
              <p className="texte-doux">Aucune tranche à payer pour cet enfant.</p>
            )}

            <div className="formulaire-actions">
              <Link to="/parent/enfants" className="btn btn-secondaire">Retour</Link>
              <button type="submit" className="btn btn-principal">Payer maintenant</button>
            </div>
          </form>

          <div className="carte apercu">
            <h2 className="section-titre">Récapitulatif</h2>
            <strong>{enfant.prenom} {enfant.nom}</strong>
            <span className="texte-doux">Classe : {enfant.classe}</span>
            <span className="texte-doux">Frais : {tranche ? tranche.libelle : '—'}</span>
            <span className="texte-doux">Opérateur : {operateur}</span>
            <strong className="montant-rouge">{tranche ? montant(tranche.montant) : '0 FCFA'}</strong>
          </div>
        </div>
      )}

      {etape === 2 && (
        <div className="carte">
          <h2 className="section-titre"><Loader size={20} className="tourne" /> Paiement en cours...</h2>
          <p>
            Une demande de {montant(tranche.montant)} a été envoyée au {numero} ({operateur}).
            Validez-la sur votre téléphone.
          </p>
          <p className="texte-doux">Statut : en attente</p>
        </div>
      )}

      {etape === 3 && resultat && (
        <div className="carte">
          {resultat.statut === 'valide' ? (
            <>
              <h2 className="section-titre"><Check size={20} /> Paiement réussi !</h2>
              <p>Votre paiement a été enregistré avec succès.</p>
              <div className="liste-lignes">
                <div className="ligne"><span className="texte-doux">Référence</span><strong>{resultat.reference}</strong></div>
                <div className="ligne"><span className="texte-doux">Élève</span><strong>{enfant.prenom} {enfant.nom}</strong></div>
                <div className="ligne"><span className="texte-doux">Classe</span><strong>{enfant.classe}</strong></div>
                <div className="ligne"><span className="texte-doux">Frais</span><strong>{tranche.libelle}</strong></div>
                <div className="ligne"><span className="texte-doux">Montant payé</span><strong className="montant-vert">{montant(tranche.montant)}</strong></div>
                <div className="ligne"><span className="texte-doux">Mode de paiement</span><strong>{operateur} Mobile Money</strong></div>
                <div className="ligne"><span className="texte-doux">Date</span><strong>{new Date().toLocaleString('fr-FR')}</strong></div>
              </div>
              <div className="formulaire-actions">
                <button type="button" className="btn btn-secondaire" onClick={() => window.print()}>
                  <Printer size={16} /> Imprimer le reçu
                </button>
                <Link to="/parent/enfants" className="btn btn-principal">Retour à mes enfants</Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="section-titre"><X size={20} /> Paiement échoué</h2>
              <p>Le paiement n'a pas abouti. Aucun montant n'a été débité.</p>
              <div className="formulaire-actions">
                <Link to="/parent/enfants" className="btn btn-secondaire">Retour</Link>
                <button type="button" className="btn btn-principal" onClick={recommencer}>Réessayer</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}