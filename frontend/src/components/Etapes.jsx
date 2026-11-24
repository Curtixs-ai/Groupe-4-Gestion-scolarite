export default function Etapes({ etapes, etapeActuelle }) {
  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
      {etapes.map((nom, index) => {
        const numero = index + 1
        const active = numero === etapeActuelle
        const terminee = numero < etapeActuelle

        return (
          <div
            key={nom}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                background: active || terminee ? '#1e3a8a' : '#e2e8f0',
                color: active || terminee ? 'white' : '#64748b',
              }}
            >
              {terminee ? '✓' : numero}
            </span>
            <span style={{ fontWeight: active ? 'bold' : 'normal' }}>{nom}</span>
          </div>
        )
      })}
    </div>
  )
}