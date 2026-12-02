export default function Banniere({ titre, sousTitre, icone, image = '/banniere.jpg' }) {
  return (
    <div className="banniere" style={{ '--image': `url(${image})` }}>
      {icone && <div className="banniere-icone">{icone}</div>}
      <div>
        <h1>{titre}</h1>
        {sousTitre && <p>{sousTitre}</p>}
      </div>
    </div>
  )
}