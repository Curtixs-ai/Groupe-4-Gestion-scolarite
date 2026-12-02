export default function Tableau({ colonnes, lignes }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
      <thead>
        <tr>
          {colonnes.map((col) => (
            <th
              key={col.cle}
              style={{
                textAlign: 'left',
                padding: 12,
                borderBottom: '2px solid #e2e8f0',
                color: '#64748b',
              }}
            >
              {col.titre}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map((ligne, index) => (
          <tr key={index}>
            {colonnes.map((col) => (
              <td
                key={col.cle}
                style={{ padding: 12, borderBottom: '1px solid #e2e8f0' }}
              >
                {col.rendu ? col.rendu(ligne) : ligne[col.cle]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}