import { useEffect, useState } from 'react';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from '../../api/questions';
import Layout from '../../components/Layout';

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ text: '', type: 'TEST', difficulty: 'EASY', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A' });
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { load(); }, []);
  const load = async () => { const res = await getQuestions(); setQuestions(res.data); };

  const openCreate = () => {
    setEditing(null);
    setForm({ text: '', type: 'TEST', difficulty: 'EASY', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A' });
    setError(''); setModal(true);
  };

  const openEdit = (q) => {
    setEditing(q);
    setForm({ text: q.text, type: q.type, difficulty: q.difficulty, optionA: q.optionA || '', optionB: q.optionB || '', optionC: q.optionC || '', optionD: q.optionD || '', correctOption: q.correctOption || 'A' });
    setError(''); setModal(true);
  };

  const save = async () => {
    setError('');
    try {
      editing ? await updateQuestion(editing.id, form) : await createQuestion(form);
      setModal(false); load();
    } catch (e) { setError(e.response?.data?.message || 'Xəta'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Silmək istəyirsiniz?')) return;
    setListError('');
    setDeletingId(id);
    try {
      await deleteQuestion(id);
      load();
    } catch (e) {
      setListError(e.response?.data?.message || 'Sual silinmədi, naməlum xəta baş verdi.');
    } finally {
      setDeletingId(null);
    }
  };

  const diffColors = { EASY: '#15803d', MEDIUM: '#a16207', HARD: '#b91c1c' };
  const diffLabels = { EASY: 'Asan', MEDIUM: 'Orta', HARD: 'Çətin' };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Suallar</h1>
        <button onClick={openCreate} style={btnPrimary}>+ Yeni sual</button>
      </div>

      {listError && (
        <div style={{ ...errBox, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{listError}</span>
          <button onClick={() => setListError('')} style={{ ...closeBtn, color: '#dc2626' }}>✕</button>
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={th}>Sual</th><th style={th}>Tip</th><th style={th}>Çətinlik</th><th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {questions.map(q => (
              <tr key={q.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                <td style={{ ...td, maxWidth: 300 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.text}</div>
                </td>
                <td style={td}>
                  <span style={{ background: q.type === 'TEST' ? '#dbeafe' : '#fff7ed', color: q.type === 'TEST' ? '#1d4ed8' : '#c2410c', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                    {q.type === 'TEST' ? 'Test' : 'Açıq'}
                  </span>
                </td>
                <td style={{ ...td, color: diffColors[q.difficulty], fontWeight: 600 }}>{diffLabels[q.difficulty]}</td>
                <td style={{ ...td, textAlign: 'right' }}>
                  <button onClick={() => openEdit(q)} style={btnOutline}>Düzəliş</button>
                  <button
                    onClick={() => remove(q.id)}
                    disabled={deletingId === q.id}
                    style={{ ...btnOutline, color: '#dc2626', borderColor: '#dc2626', marginLeft: 8, opacity: deletingId === q.id ? 0.6 : 1 }}
                  >
                    {deletingId === q.id ? 'Silinir...' : 'Sil'}
                  </button>
                </td>
              </tr>
            ))}
            {questions.length === 0 && <tr><td colSpan={4} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Sual tapılmadı</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={overlayStyle}>
          <div style={modalBox}>
            <div style={modalHead}>
              <h2 style={{ margin: 0, fontSize: 16 }}>{editing ? 'Düzəliş et' : 'Yeni sual'}</h2>
              <button onClick={() => setModal(false)} style={closeBtn}>✕</button>
            </div>
            <div style={{ padding: 24, maxHeight: '70vh', overflowY: 'auto' }}>
              {error && <div style={errBox}>{error}</div>}
              <div style={{ marginBottom: 16 }}>
                <label style={lbl}>Sual mətni</label>
                <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} style={{ ...inp, height: 80, resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={lbl}>Tip</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={inp}>
                    <option value="TEST">Test</option>
                    <option value="OPEN">Açıq</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Çətinlik</label>
                  <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })} style={inp}>
                    <option value="EASY">Asan</option>
                    <option value="MEDIUM">Orta</option>
                    <option value="HARD">Çətin</option>
                  </select>
                </div>
              </div>
              {form.type === 'TEST' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    {['A', 'B', 'C', 'D'].map(opt => (
                      <div key={opt}>
                        <label style={lbl}>Variant {opt}</label>
                        <input value={form[`option${opt}`]} onChange={e => setForm({ ...form, [`option${opt}`]: e.target.value })} style={inp} />
                      </div>
                    ))}
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={lbl}>Düzgün cavab</label>
                    <select value={form.correctOption} onChange={e => setForm({ ...form, correctOption: e.target.value })} style={inp}>
                      {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button onClick={() => setModal(false)} style={btnOutline}>Ləğv et</button>
                <button onClick={save} style={btnPrimary}>Saxla</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

const th = { padding: '12px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase' };
const td = { padding: '14px 16px', fontSize: 14 };
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 };
const modalBox = { background: '#fff', borderRadius: 16, width: '100%', maxWidth: 500, boxShadow: '0 25px 50px rgba(0,0,0,0.2)' };
const modalHead = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' };
const closeBtn = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' };
const lbl = { display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14, color: '#374151' };
const inp = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };
const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 };
const btnPrimary = {
  background: '#2563eb',
  color: '#fff',
  border: 'none',
  padding: '10px 16px',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14
};

const btnOutline = {
  background: '#fff',
  color: '#374151',
  border: '1px solid #d1d5db',
  padding: '10px 16px',
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14
};