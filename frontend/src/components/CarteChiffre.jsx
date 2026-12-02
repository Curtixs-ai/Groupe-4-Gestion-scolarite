export default function CarteChiffre({ titre, valeur, detail, icone, couleur = 'bleu' }) {
  return (
    <div className="carte-chiffre">
      {icone && <div className={'pastille pastille-' + couleur}>{icone}</div>}
      <div>
        <p className="carte-chiffre-titre">{titre}</p>
        <p className="carte-chiffre-valeur">
          {valeur} {detail && <span className="carte-chiffre-detail">{detail}</span>}
        </p>
      </div>
    </div>
  )
}