const statuts = {
  paye: { classe: 'badge-vert', texte: 'Payé' },
  partiel: { classe: 'badge-orange', texte: 'Partiel' },
  impaye: { classe: 'badge-rouge', texte: 'Impayé' },

  // Statuts ajoutés pour les autres pages (ils correspondent à la BDD)
  actif: { classe: 'badge-vert', texte: 'Actif' },
  reussi: { classe: 'badge-vert', texte: 'Réussi' },
  valide: { classe: 'badge-vert', texte: 'Validé' },
  en_attente: { classe: 'badge-jaune', texte: 'En attente' },
  echoue: { classe: 'badge-rouge', texte: 'Échoué' },
  demande: { classe: 'badge-bleu', texte: 'Demandé' },
  refuse: { classe: 'badge-rouge', texte: 'Refusé' },
}

export default function BadgeStatut({ statut, libelle }) {
  const s = statuts[statut] || { classe: 'badge-bleu', texte: statut }

  return <span className={'badge ' + s.classe}>{libelle || s.texte}</span>
}