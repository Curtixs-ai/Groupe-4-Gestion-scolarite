import { cyclesExemples } from './exemples'

// Nouvelle clé : l'ancienne contenait des tarifs par classe, qui ne sont plus valables
const CLE = 'frais'

// Frais par cycle. Tout est à 0 tant que l'administrateur n'a rien fixé.
export function lireTarifs() {
  try {
    const sauvegardes = JSON.parse(localStorage.getItem(CLE))
            // On ne garde les données enregistrées que si chaque ligne a un cycle (sinon : anciennes données)
    if (Array.isArray(sauvegardes) && sauvegardes.every((t) => t.cycle)) return sauvegardes
  } catch {
    // données illisibles : on repart de zéro
  }
  return cyclesExemples.map((c) => ({
    cycle: c.nom,
    inscription: 0,
    reinscription: 0,
    scolarite: 0,
    tranches: 3,
  }))
}

export function enregistrerTarifs(liste) {
  localStorage.setItem(CLE, JSON.stringify(liste))
}

// Frais d'une classe : on retrouve son cycle, puis les frais de ce cycle
export function tarifDeClasse(nomClasse) {
  const cycle = cyclesExemples.find((c) => c.classes.includes(nomClasse))
  if (!cycle) return null
  return lireTarifs().find((t) => t.cycle === cycle.nom) || null
}