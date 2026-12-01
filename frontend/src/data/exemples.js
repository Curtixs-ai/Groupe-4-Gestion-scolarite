// DONNÉES FICTIVES, pour la maquette uniquement.
// Elles seront remplacées par les vraies données de l'API plus tard.

export const enfants = [
  { id: 1, matricule: 'MAT-0001', nom: 'Yao', prenom: 'Komlan', classe: '6ème ', statut: 'ancien', inscrit_le: '12/09/2025', paye: 750000, reste: 50000, echeance: '30/12/2025', etat: 'partiel' },
  { id: 2, matricule: 'MAT-0002', nom: 'Tessou', prenom: 'Grâce', classe: '5ème ', statut: 'nouveau', inscrit_le: '10/11/2025', paye: 600000, reste: 100000, echeance: '31/01/2026', etat: 'partiel' },
]

export const classes = [
  'Maternelle 1', 'Maternelle 2', 'Maternelle 3',
  'CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2',
  '6ème', '5ème', '4ème', '3ème',
  '2nde', '1ère', 'Terminale',
]

export const activites = [
  { id: 1, titre: 'Paiement effectué', date: '12/11/2025 à 14:30', badge: '+ 15 000 FCFA', statut: 'reussi' },
  { id: 2, titre: 'Remboursement traité', date: '10/11/2025', badge: 'Validé', statut: 'valide' },
  { id: 3, titre: "Rappel d'échéance", date: '08/11/2025', badge: 'Rappel', statut: 'en_attente' },
]

// Met un nombre au format « 750 000 FCFA »
export const montant = (n) => n.toLocaleString('fr-FR') + ' FCFA'

// Initiales d'un enfant (« YK »), en attendant les photos
export const initiales = (e) => (e.prenom[0] + e.nom[0]).toUpperCase()
export const tranches = [
  { id: 1, enfant_id: 1, libelle: 'Tranche 3', montant: 50000, echeance: '30/12/2025', statut: 'a_payer' },
  { id: 2, enfant_id: 2, libelle: 'Tranche 2', montant: 50000, echeance: '31/01/2026', statut: 'a_payer' },
  { id: 3, enfant_id: 2, libelle: 'Tranche 3', montant: 50000, echeance: '31/03/2026', statut: 'a_payer' },
]
export const transactions = [
  { id: 1, date: '23/11/2025', reference: 'EDG20251123-00147', enfant_id: 1, type: 'Scolarité', montant: 250000, statut: 'valide' },
  { id: 2, date: '15/10/2025', reference: 'EDG20251015-00923', enfant_id: 2, type: 'Inscription', montant: 150000, statut: 'valide' },
  { id: 3, date: '02/10/2025', reference: 'EDG20251002-00789', enfant_id: 1, type: 'Scolarité', montant: 250000, statut: 'en_attente' },
  { id: 4, date: '20/09/2025', reference: 'EDG20250920-00632', enfant_id: 2, type: 'Frais généraux', montant: 100000, statut: 'valide' },
  { id: 5, date: '14/09/2025', reference: 'EDG20250914-00421', enfant_id: 1, type: 'Scolarité', montant: 200000, statut: 'echoue' },
]
export const motifs = [
  'Paiement en double', 'Erreur de montant', 'Erreur de paiement',
  'Problème technique', 'Raison personnelle',
]

export const demandes = [
  { id: 1, reference: 'REF-20251120-0047', date: '20/11/2025', transaction_id: 1, motif: 'Paiement en double', montant: 250000, statut: 'en_attente' },
  { id: 2, reference: 'REF-20251020-0031', date: '20/10/2025', transaction_id: 2, motif: 'Erreur de montant', montant: 150000, statut: 'valide' },
  { id: 3, reference: 'REF-20250925-0012', date: '25/09/2025', transaction_id: 4, motif: 'Raison personnelle', montant: 100000, statut: 'refuse' },
]
export const notificationsExemples = [
  { id: 1, type: 'paiement', titre: 'Paiement reçu', message: 'Votre paiement de 50 000 FCFA a bien été reçu.', date: '24/11/2025', lu: false },
  { id: 2, type: 'rappel', titre: 'Échéance proche', message: 'La 2ème tranche arrive à échéance dans 5 jours.', date: '23/11/2025', lu: false },
  { id: 3, type: 'remboursement', titre: 'Remboursement traité', message: 'Votre demande REF-20251020-0031 a été acceptée.', date: '21/11/2025', lu: true },
  { id: 4, type: 'inscription', titre: 'Inscription validée', message: "L'inscription de votre enfant a été validée.", date: '15/11/2025', lu: true },
]
export const parentExemple = { nom: 'Yao', prenom: 'Komlan', telephone: '0197000000', code: '1234' }
export const utilisateursExemples = [
  { id: 1, nom: 'Administrateur EduGestion', identifiant: 'admin@edugestion.bj', role: 'administrateur', actif: true },
  { id: 2, nom: 'Comptable principal', identifiant: 'comptable@edugestion.bj', role: 'comptable', actif: true },
  { id: 3, nom: 'Aïcha Houngbo', identifiant: '97000001', role: 'parent', actif: true },
  { id: 4, nom: 'Koffi Adjovi', identifiant: '96000002', role: 'parent', actif: false },
  { id: 5, nom: 'Marie Dossou', identifiant: '95000003', role: 'parent', actif: true },
]
export const anneesExemples = [
  { id: 1, libelle: '2026-2027', debut: '2026-09-01', fin: '2027-08-31', courante: true },
  { id: 2, libelle: '2025-2026', debut: '2025-09-01', fin: '2026-08-31', courante: false },
  { id: 3, libelle: '2024-2025', debut: '2024-09-01', fin: '2025-08-31', courante: false },
  { id: 4, libelle: '2023-2024', debut: '2023-09-01', fin: '2024-08-31', courante: false },
]

export const cyclesExemples = [
  { nom: 'Primaire', classes: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'] },
  { nom: 'Secondaire général - 1er cycle', classes: ['6ème', '5ème', '4ème', '3ème'] },
  { nom: 'Secondaire général - 2nd cycle', classes: ['2nde', '1ère', 'Terminale'] },
]
// Données fictives pour les statistiques (à remplacer par l'API)
export const classesStats = cyclesExemples.flatMap((c, ci) =>
  c.classes.map((nom, i) => ({ nom, cycle: c.nom, effectif: 30 + ((ci * 7 + i * 5) % 25) }))
)

const MONTANT_TYPE = { inscription: 25000, scolarite: 60000, general: 10000 }

// Un enregistrement par mois, par classe et par type de frais (mois 0 = déc. 2024, 23 = nov. 2026)
export const paiementsStats = []
for (let m = 0; m < 24; m++) {
  classesStats.forEach((c, ci) => {
    Object.keys(MONTANT_TYPE).forEach((type, ti) => {
      const s = (m * 3 + ci * 5 + ti * 7) % 10
      paiementsStats.push({
        mois: m,
        classe: c.nom,
        cycle: c.cycle,
        type,
        montant: MONTANT_TYPE[type] * (5 + ((m + ci) % 6)),
        statut: s < 7 ? 'valide' : s < 9 ? 'en_attente' : 'echoue',
      })
    })
  })
}