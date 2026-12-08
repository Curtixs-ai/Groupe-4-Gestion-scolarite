import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Smartphone, Check, X, Loader, Printer } from 'lucide-react'
import Banniere from '../components/Banniere'
import { montant } from '../data/exemples'
import api from '../services/api'

const OPERATEURS = ['MTN', 'Moov Africa', 'Celtiis']

export default function PaiementMomo() {
  const [etape, setEtape] = useState(1) // 1 détails, 2 en cours, 3 résultat
  const [enfants, setEnfants] = useState([])
  const [enfantId, setEnfantId] = useState('')
  const [trancheId, setTrancheId] = useState('')
  const [operateur, setOperateur] = useState('MTN')
  const [numero, setNumero] = useState('')
  const [erreur, setErreur] = useState('')
  const [resultat, setResultat] = useState(null) // { statut, reference }

  function charger() {
    api.get('/paiements/a-payer')
      .then((res) => {
        setEnfants(res.data)
        if (res.data.length) setEnfantId(res.data[0].enfant_id)
      })
      .catch(() => setErreur('Impossible de charger vos enfants.'))
  }

  useEffect(() => {
    charger()
  }, [])

  const enfant = enfants.find((e) => e.enfant_id === Number(enfantId))
  const tranchesEnfant = enfant ? enfant.tranches.filter((t) => t.reste > 0) : []
  const articlesEnfant = enfant ? (enfant.articles || []).filter((a) => a.reste > 0) : []
  const tranche = tranchesEnfant.find((t) => 't-' + t.id === trancheId)
  const article = articlesEnfant.find((a) => 'a-' + a.id === trancheId)
  // ce que le parent est en train de payer : une tranche ou un article
  const aPayer = tranche
    ? { frais: tranche.frais + ' - tranche ' + tranche.numero, reste: tranche.reste }
    : article
      ? { frais: article.libelle, reste: article.reste }
      : null

  function changerEnfant(e) {
    setEnfantId(e.target.value)
    setTrancheId('')
  }

  async function payer(e) {
    e.preventDefault()
    const chiffres = numero.replace(/\s/g, '')
    if (!aPayer) return setErreur('Choisissez ce que vous voulez payer.')
    if (!/^\d{8,10}$/.test(chiffres)) {
      return setErreur('Entrez un numéro Mobile Money valide (8 à 10 chiffres).')
    }
    setErreur('')
    setNumero(chiffres)
    setEtape(2)

    try {
      // 1) on crée le paiement (statut en_attente)
      const { data: paiement } = await api.post('/paiements', {
        inscription_id: enfant.inscription_id,
        ...(tranche ? { tranche_id: tranche.id } : { frais_id: article.id }),
        operateur,
        numero_momo: chiffres,
      })

      // 2) on simule l'attente de la validation sur le téléphone
      await new Promise((r) => setTimeout(r, 2500))

      // 3) on confirme (un numéro finissant par 0 échoue, comme avant)
      const { data } = await api.post('/paiements/' + paiement.id + '/confirmer', {
        resultat: chiffres.endsWith('0') ? 'echoue' : 'valide',
      })

      setResultat({ statut: data.statut, reference: data.reference })
      setEtape(3)
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur pendant le paiement.')
      setEtape(1)
    }
  }

  function recommencer() {
    setResultat(null)
    setTrancheId('')
    charger()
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
                    <option key={e.enfant_id} value={e.enfant_id}>{e.prenom} {e.nom}</option>
                  ))}
                </select>
              </label>
              <label className="champ">
                À payer *
                <select value={trancheId} onChange={(e) => setTrancheId(e.target.value)}>
                  <option value="">Choisir ce que vous payez</option>
                  {tranchesEnfant.length > 0 && (
                    <optgroup label="Scolarité">
                      {tranchesEnfant.map((t) => (
                        <option key={'t' + t.id} value={'t-' + t.id}>
                          {t.frais} - tranche {t.numero} : {montant(t.reste)} (échéance {t.date_limite})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {articlesEnfant.length > 0 && (
                    <optgroup label="Frais généraux">
                      {articlesEnfant.map((a) => (
                        <option key={'a' + a.id} value={'a-' + a.id}>
                          {a.libelle} : {montant(a.reste)}
                        </option>
                      ))}
                    </optgroup>
                  )}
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

            {enfant && tranchesEnfant.length === 0 && articlesEnfant.length === 0 && (
              <p className="texte-doux">Rien à payer pour cet enfant.</p>
            )}

            <div className="formulaire-actions">
              <Link to="/parent/enfants" className="btn btn-secondaire">Retour</Link>
              <button type="submit" className="btn btn-principal">Payer maintenant</button>
            </div>
          </form>

          <div className="carte apercu">
            <h2 className="section-titre">Récapitulatif</h2>
            {enfant && <strong>{enfant.prenom} {enfant.nom}</strong>}
            <span className="texte-doux">Frais : {aPayer ? aPayer.frais : '—'}</span>
            <span className="texte-doux">Opérateur : {operateur}</span>
            <strong className="montant-rouge">{aPayer ? montant(aPayer.reste) : '0 FCFA'}</strong>
          </div>
        </div>
      )}

      {etape === 2 && (
        <div className="carte">
          <h2 className="section-titre"><Loader size={20} className="tourne" /> Paiement en cours...</h2>
          <p>
            Une demande de {montant(aPayer.reste)} a été envoyée au {numero} ({operateur}).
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
                <div className="ligne"><span className="texte-doux">Frais</span><strong>{aPayer.frais}</strong></div>
                <div className="ligne"><span className="texte-doux">Montant payé</span><strong className="montant-vert">{montant(aPayer.reste)}</strong></div>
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