import { useState } from 'react'
import { User, Save, KeyRound } from 'lucide-react'
import Banniere from '../components/Banniere'
import { parentExemple } from '../data/exemples'

export default function MonProfil() {
  const [parent, setParent] = useState(parentExemple)
  const [infos, setInfos] = useState({
    nom: parentExemple.nom,
    prenom: parentExemple.prenom,
    telephone: parentExemple.telephone,
  })
  const [codes, setCodes] = useState({ ancien: '', nouveau: '', confirmation: '' })
  const [erreurInfos, setErreurInfos] = useState('')
  const [succesInfos, setSuccesInfos] = useState('')
  const [erreurCode, setErreurCode] = useState('')
  const [succesCode, setSuccesCode] = useState('')

  const initiales = ((parent.prenom[0] || '') + (parent.nom[0] || '')).toUpperCase()

  function modifierInfos(e) {
    setInfos({ ...infos, [e.target.name]: e.target.value })
  }

  function modifierCodes(e) {
    setCodes({ ...codes, [e.target.name]: e.target.value })
  }

  function enregistrerInfos(e) {
    e.preventDefault()
    setSuccesInfos('')
    if (!infos.nom || !infos.prenom || !infos.telephone) {
      setErreurInfos('Tous les champs sont obligatoires.')
      return
    }
    if (!/^[0-9]{8,10}$/.test(infos.telephone)) {
      setErreurInfos('Le téléphone doit contenir 8 à 10 chiffres.')
      return
    }
    setParent({ ...parent, ...infos })
    setErreurInfos('')
    setSuccesInfos('Vos informations ont été mises à jour.')
  }

  function changerCode(e) {
    e.preventDefault()
    setSuccesCode('')
    if (codes.ancien !== parent.code) {
      setErreurCode("L'ancien code est incorrect.")
      return
    }
    if (!/^[0-9]{4,6}$/.test(codes.nouveau)) {
      setErreurCode('Le nouveau code doit contenir 4 à 6 chiffres.')
      return
    }
    if (codes.nouveau !== codes.confirmation) {
      setErreurCode('La confirmation ne correspond pas au nouveau code.')
      return
    }
    setParent({ ...parent, code: codes.nouveau })
    setCodes({ ancien: '', nouveau: '', confirmation: '' })
    setErreurCode('')
    setSuccesCode('Votre code a été modifié.')
  }

  return (
    <div>
      <Banniere
        titre="Mon profil"
        sousTitre="Gérez vos informations personnelles et votre code d'accès."
        icone={<User size={28} />}
      />

      <div className="page-deux-colonnes">
        <div>
          <form className="carte" onSubmit={enregistrerInfos}>
            <h2 className="section-titre">Informations personnelles</h2>
            {erreurInfos && <p className="message-erreur">{erreurInfos}</p>}
            {succesInfos && <p className="message-succes">{succesInfos}</p>}

            <div className="formulaire-grille">
              <label className="champ">
                Nom *
                <input name="nom" value={infos.nom} onChange={modifierInfos} />
              </label>
              <label className="champ">
                Prénom *
                <input name="prenom" value={infos.prenom} onChange={modifierInfos} />
              </label>
              <label className="champ">
                Téléphone *
                <input name="telephone" value={infos.telephone} onChange={modifierInfos} />
              </label>
            </div>

            <div className="formulaire-actions">
              <span />
              <button type="submit" className="btn btn-principal">
                <Save size={16} /> Enregistrer
              </button>
            </div>
          </form>

          <form className="carte" onSubmit={changerCode}>
            <h2 className="section-titre"><KeyRound size={20} /> Changer mon code</h2>
            {erreurCode && <p className="message-erreur">{erreurCode}</p>}
            {succesCode && <p className="message-succes">{succesCode}</p>}

            <div className="formulaire-grille">
              <label className="champ">
                Ancien code *
                <input type="password" name="ancien" value={codes.ancien} onChange={modifierCodes} />
              </label>
              <label className="champ">
                Nouveau code (4 à 6 chiffres) *
                <input type="password" name="nouveau" value={codes.nouveau} onChange={modifierCodes} />
              </label>
              <label className="champ">
                Confirmer le nouveau code *
                <input type="password" name="confirmation" value={codes.confirmation} onChange={modifierCodes} />
              </label>
            </div>

            <div className="formulaire-actions">
              <span />
              <button type="submit" className="btn btn-principal">Modifier le code</button>
            </div>
          </form>
        </div>

        <div className="carte apercu">
          <div className="avatar avatar-grand">{initiales}</div>
          <strong>{parent.prenom} {parent.nom}</strong>
          <span className="texte-doux">{parent.telephone}</span>
          <span className="badge badge-bleu">Parent</span>
        </div>
      </div>
    </div>
  )
}