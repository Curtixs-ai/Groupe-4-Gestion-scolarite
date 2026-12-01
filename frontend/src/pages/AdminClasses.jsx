import { enfants } from '../data/exemples'

const CYCLES = [
  { nom: 'Primaire', classes: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'] },
  { nom: 'Secondaire général - 1er cycle', classes: ['6ème', '5ème', '4ème', '3ème'] },
  { nom: 'Secondaire général - 2nd cycle', classes: ['2nde', '1ère', 'Terminale'] },
]

// '6ème A' devient '6ème'
const niveau = (classe) => classe.replace(/ [A-Z]$/, '')

export default function AdminClasses() {
  const effectif = (nomClasse) =>
    enfants.filter((e) => niveau(e.classe) === nomClasse).length

  return (
    <div>
      <h1>Classes</h1>
      <p className="cls-intro">
        {CYCLES.reduce((n, c) => n + c.classes.length, 0)} classes réparties en {CYCLES.length} cycles.
      </p>

      {CYCLES.map((cycle) => (
        <section key={cycle.nom} className="cls-cycle">
          <h2>{cycle.nom}</h2>
          <div className="cls-grille">
            {cycle.classes.map((c) => (
              <div key={c} className="cls-carte">
                <strong>{c}</strong>
                <span>{effectif(c)} enfant(s)</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}