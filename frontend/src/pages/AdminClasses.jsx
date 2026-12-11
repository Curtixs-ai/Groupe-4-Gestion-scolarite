import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AdminClasses() {
  const [cycles, setCycles] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api
      .get('/classes/effectifs')
      .then((res) => setCycles(res.data))
      .catch(() => setErreur('Impossible de charger les classes.'))
  }, [])

  const total = cycles.reduce((n, c) => n + c.classes.length, 0)

  return (
    <div>
      <h1>Classes</h1>
      <p className="cls-intro">
        {total} classes réparties en {cycles.length} cycles.
      </p>

      {erreur && <p className="message-erreur">{erreur}</p>}

      {cycles.map((cycle) => (
        <section key={cycle.cycle} className="cls-cycle">
          <h2>{cycle.cycle}</h2>
          <div className="cls-grille">
            {cycle.classes.map((c) => (
              <div key={c.id} className="cls-carte">
                <strong>{c.nom}</strong>
                <span>{c.effectif} enfant(s)</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}