export default function CarteChiffre({ titre, valeur, detail }) {
  return (
    <div
      style={{
        background: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 20,
        minWidth: 180,
      }}
    >
      <p style={{ margin: 0, color: '#64748b' }}>{titre}</p>
      <p style={{ margin: '8px 0', fontSize: 28, fontWeight: 'bold' }}>{valeur}</p>
      {detail && <p style={{ margin: 0, fontSize: 14, color: '#64748b' }}>{detail}</p>}
    </div>
  )
}