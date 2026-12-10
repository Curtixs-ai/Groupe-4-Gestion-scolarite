import { useCallback, useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';
// À adapter : récupérez le jeton Sanctum comme le fait le reste de l'application
const getToken = () => localStorage.getItem('token');

const fcfa = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n ?? 0))} FCFA`;

const card = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 16 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 };

function Stat({ label, value, color = '#111827' }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 13, color: '#6b7280' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function Bars({ title, rows, labelKey }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <div style={card}>
      <h3 style={{ margin: '0 0 12px' }}>{title}</h3>
      {rows.length === 0 && <p style={{ color: '#6b7280' }}>Aucune donnée.</p>}
      {rows.map((r) => (
        <div key={r[labelKey]} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span>{r[labelKey]}</span>
            <strong>{fcfa(r.total)}</strong>
          </div>
          <div style={{ background: '#eef2ff', height: 8, borderRadius: 4 }}>
            <div style={{ width: `${(r.total / max) * 100}%`, height: 8, borderRadius: 4, background: '#4f46e5' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardComptable() {
  const [filtres, setFiltres] = useState({ debut: '', fin: '', granularite: 'month', classe_id: '' });
  const [data, setData] = useState(null);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur('');
    try {
      const params = new URLSearchParams(Object.entries(filtres).filter(([, v]) => v !== ''));
      const res = await fetch(`${API}/comptable/dashboard?${params}`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 403) throw new Error('Accès réservé au comptable.');
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      setData(await res.json());
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }, [filtres]);

  useEffect(() => {
    charger();
  }, [charger]);

  const set = (k) => (e) => setFiltres((f) => ({ ...f, [k]: e.target.value }));
  const s = data?.synthese;

  return (
    <div style={{ padding: 24, display: 'grid', gap: 16, maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ margin: 0 }}>Tableau de bord du comptable</h2>

      <div style={{ ...card, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end' }}>
        <label>Du <input type="date" value={filtres.debut} onChange={set('debut')} /></label>
        <label>Au <input type="date" value={filtres.fin} onChange={set('fin')} /></label>
        <label>
          Période{' '}
          <select value={filtres.granularite} onChange={set('granularite')}>
            <option value="day">Jour</option>
            <option value="week">Semaine</option>
            <option value="month">Mois</option>
            <option value="year">Année</option>
          </select>
        </label>
        <label>
          Classe{' '}
          <select value={filtres.classe_id} onChange={set('classe_id')}>
            <option value="">Toutes</option>
            {(data?.classes ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.nom}</option>
            ))}
          </select>
        </label>
        {chargement && <span>Chargement…</span>}
      </div>

      {erreur && <div style={{ ...card, color: '#b91c1c' }}>{erreur}</div>}

      {s && (
        <>
          <div style={grid}>
            <Stat label="Total encaissé" value={fcfa(s.total_encaisse)} color="#047857" />
            <Stat label="Total remboursé" value={fcfa(s.total_rembourse)} color="#b45309" />
            <Stat label="Encaissé net" value={fcfa(s.encaisse_net)} />
            <Stat label="Taux de recouvrement" value={s.taux_recouvrement_pct == null ? '—' : `${s.taux_recouvrement_pct} %`} />
            <Stat label="Élèves à jour" value={s.eleves_a_jour} color="#047857" />
            <Stat label="Élèves en retard" value={s.eleves_en_retard} color="#b91c1c" />
          </div>

          <div style={grid}>
            <Bars title="Encaissé par période" rows={data.encaisse_par_periode} labelKey="periode" />
            <Bars title="Encaissé par classe" rows={data.encaisse_par_classe} labelKey="classe" />
            <Bars title="Encaissé par type de frais" rows={data.encaisse_par_type_frais} labelKey="type_frais" />
          </div>

          <div style={{ ...card, overflowX: 'auto' }}>
            <h3 style={{ margin: '0 0 12px' }}>Élèves en retard de paiement</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#6b7280', fontSize: 13 }}>
                  <th>Élève</th><th>Classe</th><th>Dû échu</th><th>Payé (net)</th><th>Reste à payer</th>
                </tr>
              </thead>
              <tbody>
                {data.eleves_en_retard.map((e) => (
                  <tr key={e.inscription_id} style={{ borderTop: '1px solid #f3f4f6' }}>
                    <td>{e.nom} {e.prenom}</td>
                    <td>{e.classe}</td>
                    <td>{fcfa(e.du_echu)}</td>
                    <td>{fcfa(e.net_paye)}</td>
                    <td style={{ color: '#b91c1c', fontWeight: 600 }}>{fcfa(e.reste_a_payer)}</td>
                  </tr>
                ))}
                {data.eleves_en_retard.length === 0 && (
                  <tr><td colSpan={5} style={{ color: '#6b7280' }}>Aucun retard.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
