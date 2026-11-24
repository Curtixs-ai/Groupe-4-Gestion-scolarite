export default function Banniere({ titre, sousTitre }) {
  return (
    <div
      style={{
        background: '#1e3a8a',
        color: 'white',
        padding: '24px 28px',
        borderRadius: 12,
        marginBottom: 24,
      }}
    >
      <h1 style={{ margin: 0 }}>{titre}</h1>
      {sousTitre && <p style={{ margin: '8px 0 0' }}>{sousTitre}</p>}
    </div>
  )
}