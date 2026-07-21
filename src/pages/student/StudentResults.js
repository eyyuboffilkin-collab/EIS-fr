import { useEffect, useState } from 'react';
import { getMyResults } from '../../api/exams';
import Layout from '../../components/Layout';

export default function StudentResults() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getMyResults();
      setResults(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Nəticələr yüklənmədi.');
    }
  };

  return (
    <Layout>
      <h1 style={{ margin: '0 0 24px', fontSize: 24, fontWeight: 700 }}>Nəticələrim</h1>
      {error && <div style={errBox}>{error}</div>}
      {results.length === 0 && !error && <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 40, textAlign: 'center', color: '#94a3b8' }}>Hələ heç bir imtahana qatılmamısınız</div>}
      {results.map(r => (
        <div key={r.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700 }}>{r.examTitle}</h2>
            <p style={{ margin: 0, fontSize: 13, color: r.fullyGraded ? '#16a34a' : '#d97706', fontWeight: 600 }}>
              {r.fullyGraded ? '✓ Tam yoxlanılıb' : '⏳ Açıq suallar yoxlanılır...'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#2563eb' }}>{r.totalScore}</p>
            <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{r.fullyGraded ? 'Final bal' : 'Müvəqqəti bal'}</p>
          </div>
        </div>
      ))}
    </Layout>
  );
}

const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 };