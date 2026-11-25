import { classes } from './exemples'

const CLE = 'tarifs'

// Tarifs par classe. Tout est à 0 tant que l'administrateur n'a rien fixé.
export function lireTarifs() {
  try {
    const sauvegardes = JSON.parse(localStorage.getItem(CLE))
    if (sauvegardes) return sauvegardes
  } catch {
    // données illisibles : on repart de zéro
  }
  return classes.map((c) => ({
    classe: c,
    inscription: 0,
    reinscription: 0,
    scolarite: 0,
    tranches: 3,
  }))
}

export function enregistrerTarifs(liste) {
  localStorage.setItem(CLE, JSON.stringify(liste))
}