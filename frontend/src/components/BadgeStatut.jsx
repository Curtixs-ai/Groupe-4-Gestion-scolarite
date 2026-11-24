const styles = {
  paye: { background: '#dcfce7', color: '#166534', texte: 'Payé' },
  partiel: { background: '#fef9c3', color: '#854d0e', texte: 'Partiel' },
  impaye: { background: '#fee2e2', color: '#991b1b', texte: 'Impayé' },
}

export default function BadgeStatut({ statut }) {
  const s = styles[statut] || { background: '#e2e8f0', color: '#334155', texte: statut }

  return (
    <span
      style={{
        background: s.background,
        color: s.color,
        padding: '4px 12px',
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 'bold',
      }}
    >
      {s.texte}
    </span>
  )
}