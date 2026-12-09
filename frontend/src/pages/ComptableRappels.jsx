import { useEffect, useState } from 'react'
import { BellRing, Pencil, Plus, Send, Trash2 } from 'lucide-react'
import Banniere from '../components/Banniere'
import { rappelsApi } from '../services/rappels'

// Partie 7 : le comptable définit des règles (« 7 jours avant la date limite »…),
// et le serveur envoie chaque matin les rappels aux parents qui doivent encore payer.

const VIDE = { libelle: '', jours: 7, moment: 'avant', canal: 'sms', message: '' }

const VARIABLES = ['{enfant}', '{montant}', '{date_limite}']

// Valeurs d'exemple pour l'aperçu du message.
const EXEMPLE = { '{enfant}': 'Awa Houngbo', '{montant}': '50 000 FCFA', '{date_limite}': '31/12/2026' }

// Formulaire (jours + avant/après) <-> API (jours_decalage : -7, 0, 3…)
function versApi(f) {
  const jours = Number(f.jours) || 0
  const decalage = f.moment === 'avant' ? -jours : f.moment === 'apres' ? jours : 0
  return { libelle: f.libelle.trim(), jours_decalage: decalage, canal: f.canal, message: f.message.trim() }
}

function versFormulaire(r) {
  const moment = r.jours_decalage < 0 ? 'avant' : r.jours_decalage > 0 ? 'apres' : 'jour'
  return { libelle: r.libelle, jours: Math.abs(r.jours_decalage), moment, canal: r.canal, message: r.message }
}

function remplirExemple(message) {
  return VARIABLES.reduce((texte, v) => texte.replaceAll(v, EXEMPLE[v]), message)
}

function messageErreur(err, defaut) {
  if (err.response?.status === 401) {
    return "Le serveur ne reconnaît pas votre session : la connexion du personnel n'est pas encore reliée à l'API."
  }
  if (err.response?.status === 422) {
    const erreurs = err.response.data.errors
    return erreurs ? Object.values(erreurs)[0][0] : err.response.data.message
  }
  return err.response?.data?.message || defaut
}

export default function ComptableRappels() {
  const [regles, setRegles] = useState([])
  const [chargement, setChargement] = useState(true)
  const [form, setForm] = useState(VIDE)
  const [enEdition, setEnEdition] = useState(null) // id de la règle modifiée, ou null pour une création
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [envoiEnCours, setEnvoiEnCours] = useState(false)

  useEffect(() => {
    rappelsApi.liste()
      .then(({ data }) => setRegles(data))
      .catch((err) => setErreur(messageErreur(err, 'Impossible de charger les règles de rappel.')))
      .finally(() => setChargement(false))
  }, [])

  const actives = regles.filter((r) => r.actif).length
  const envois = regles.reduce((total, r) => total + r.envois, 0)

  const changer = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  // Remplace la règle modifiée dans la liste, ou ajoute la nouvelle, puis retrie comme le serveur.
  function mettreAJourListe(regle) {
    setRegles((liste) =>
      [...liste.filter((r) => r.id !== regle.id), regle].sort((a, b) => a.jours_decalage - b.jours_decalage)
    )
  }

  function annuler() {
    setForm(VIDE)
    setEnEdition(null)
  }

  async function enregistrer(e) {
    e.preventDefault()
    setErreur('')
    setSucces('')

    if (form.libelle.trim() === '' || form.message.trim() === '') {
      setErreur('Donnez un nom à la règle et écrivez le message.')
      return
    }

    try {
      const { data } = enEdition
        ? await rappelsApi.modifier(enEdition, versApi(form))
        : await rappelsApi.creer(versApi(form))
      mettreAJourListe(data)
      setSucces(enEdition ? 'Règle modifiée.' : 'Règle créée : elle sera appliquée dès demain matin.')
      annuler()
    } catch (err) {
      setErreur(messageErreur(err, "La règle n'a pas pu être enregistrée."))
    }
  }

  function modifier(regle) {
    setForm(versFormulaire(regle))
    setEnEdition(regle.id)
    setErreur('')
    setSucces('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function basculer(regle) {
    try {
      const { data } = await rappelsApi.modifier(regle.id, { actif: !regle.actif })
      mettreAJourListe(data)
    } catch (err) {
      setErreur(messageErreur(err, "La règle n'a pas pu être modifiée."))
    }
  }

  async function supprimer(regle) {
    if (!window.confirm(`Supprimer la règle « ${regle.libelle} » ? Les rappels déjà envoyés restent chez les parents.`)) return
    try {
      await rappelsApi.supprimer(regle.id)
      setRegles((liste) => liste.filter((r) => r.id !== regle.id))
      if (enEdition === regle.id) annuler()
    } catch (err) {
      setErreur(messageErreur(err, "La règle n'a pas pu être supprimée."))
    }
  }

  async function envoyerMaintenant() {
    setErreur('')
    setSucces('')
    setEnvoiEnCours(true)
    try {
      const { data } = await rappelsApi.envoyerMaintenant()
      setSucces(
        data.envoyes > 0
          ? `${data.envoyes} rappel(s) envoyé(s) aujourd'hui.`
          : "Aucun nouveau rappel à envoyer aujourd'hui."
      )
      if (data.envoyes > 0) {
        const { data: liste } = await rappelsApi.liste() // met à jour le nombre d'envois
        setRegles(liste)
      }
    } catch (err) {
      setErreur(messageErreur(err, "Les rappels n'ont pas pu être envoyés."))
    } finally {
      setEnvoiEnCours(false)
    }
  }

  const apercu = versApi(form)

  return (
    <div>
      <Banniere
        titre="Gestion des rappels"
        sousTitre="Définissez quand prévenir les parents qui n'ont pas encore payé une tranche."
        icone={<BellRing size={28} />}
      />

      <div className="hist-stats">
        <div className="hist-stat"><span>Règles actives</span><strong>{actives}</strong></div>
        <div className="hist-stat"><span>Rappels envoyés</span><strong>{envois}</strong></div>
        <div className="hist-stat">
          <span>Envoi automatique chaque matin à 8 h</span>
          <button className="btn btn-secondaire btn-petit" onClick={envoyerMaintenant} disabled={envoiEnCours}>
            <Send size={14} /> {envoiEnCours ? 'Envoi…' : 'Envoyer ceux du jour'}
          </button>
        </div>
      </div>

      {erreur && <p className="message-erreur">{erreur}</p>}
      {succes && <p className="message-succes">{succes}</p>}

      <div className="cpt-deux" style={{ marginBottom: 20 }}>
        <div className="carte">
          <h2 className="section-titre">{enEdition ? 'Modifier la règle' : 'Nouvelle règle'}</h2>
          <form onSubmit={enregistrer} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="champ">
              Nom de la règle
              <input value={form.libelle} onChange={changer('libelle')} placeholder="Ex. : Rappel une semaine avant" maxLength={100} />
            </label>

            <div className="champ">
              Quand prévenir le parent ?
              <div className="rap-quand">
                {form.moment !== 'jour' && (
                  <input
                    type="number" min={1} max={60} value={form.jours} onChange={changer('jours')}
                    aria-label="Nombre de jours"
                  />
                )}
                <select value={form.moment} onChange={changer('moment')} aria-label="Par rapport à la date limite">
                  <option value="avant">jour(s) avant la date limite</option>
                  <option value="jour">le jour de la date limite</option>
                  <option value="apres">jour(s) après la date limite</option>
                </select>
              </div>
            </div>

            <label className="champ">
              Canal
              <select value={form.canal} onChange={changer('canal')}>
                <option value="sms">SMS + notification dans l'application</option>
                <option value="application">Notification dans l'application seulement</option>
              </select>
            </label>

            <label className="champ">
              Message
              <textarea
                className="champ-texte"
                rows={4}
                maxLength={500}
                value={form.message}
                onChange={changer('message')}
                placeholder="Ex. : Il reste {montant} à payer pour {enfant} avant le {date_limite}."
              />
              <span className="rap-aide">
                Variables remplacées pour chaque parent : {VARIABLES.map((v) => <code key={v}>{v}</code>)}
              </span>
            </label>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-principal">
                {enEdition ? <><Pencil size={16} /> Enregistrer</> : <><Plus size={16} /> Créer la règle</>}
              </button>
              {enEdition && <button type="button" className="btn btn-secondaire" onClick={annuler}>Annuler</button>}
            </div>
          </form>
        </div>

        <div className="carte apercu" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
          <h2 className="section-titre">Aperçu pour un parent</h2>
          <p><strong>{apercu.libelle || 'Nom de la règle'}</strong></p>
          <p>{apercu.message ? remplirExemple(apercu.message) : 'Le message apparaîtra ici.'}</p>
          <p className="texte-doux">
            Envoyé {apercu.jours_decalage === 0
              ? 'le jour de la date limite'
              : `${Math.abs(apercu.jours_decalage)} jour(s) ${apercu.jours_decalage < 0 ? 'avant' : 'après'} la date limite`}
            , seulement si la tranche n'est pas entièrement payée.
          </p>
          <p className="texte-doux">
            Canal : {form.canal === 'sms' ? 'SMS + notification dans l\'application' : "notification dans l'application"}
          </p>
        </div>
      </div>

      <div className="carte">
        <h2 className="section-titre">Règles de rappel</h2>
        {chargement ? (
          <p className="texte-doux">Chargement…</p>
        ) : regles.length === 0 ? (
          <p className="texte-doux">Aucune règle pour le moment. Créez-en une pour que les parents soient prévenus.</p>
        ) : (
          <div className="hist-tableau-conteneur">
            <table className="hist-table">
              <thead>
                <tr><th>Règle</th><th>Quand</th><th>Canal</th><th>Message</th><th>Envois</th><th>État</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {regles.map((r) => (
                  <tr key={r.id}>
                    <td>{r.libelle}</td>
                    <td>{r.description}</td>
                    <td>{r.canal === 'sms' ? 'SMS' : 'Application'}</td>
                    <td>{r.message}</td>
                    <td>{r.envois}</td>
                    <td>
                      <span className={'hist-statut ' + (r.actif ? 'hist-statut-valide' : 'hist-statut-inactif')}>
                        {r.actif ? 'Active' : 'Désactivée'}
                      </span>
                    </td>
                    <td>
                      <div className="rap-actions">
                        <button className="btn btn-secondaire btn-petit" onClick={() => modifier(r)} aria-label={`Modifier ${r.libelle}`}>
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-secondaire btn-petit" onClick={() => basculer(r)}>
                          {r.actif ? 'Désactiver' : 'Activer'}
                        </button>
                        <button className="btn btn-secondaire btn-petit rap-supprimer" onClick={() => supprimer(r)} aria-label={`Supprimer ${r.libelle}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
