import { useEffect, useState } from 'react';
import { getMyExams, createExam, deleteExam, activateExam, finishExam, addQuestion, removeQuestion, getExamResults, gradeAnswer } from '../../api/exams';
import { getQuestions } from '../../api/questions';
import Layout from '../../components/Layout';

const statusColors = { DRAFT: '#64748b', ACTIVE: '#16a34a', FINISHED: '#1d4ed8' };
const statusLabels = { DRAFT: 'Qaralama', ACTIVE: 'Aktiv', FINISHED: 'Bitib' };

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', duration: 60, easyScore: 1, mediumScore: 2, hardScore: 3 });
  const [qModal, setQModal] = useState(null);
  const [qModalError, setQModalError] = useState('');
  const [rModal, setRModal] = useState(null);
  const [results, setResults] = useState([]);
  const [grading, setGrading] = useState(null);
  const [scores, setScores] = useState({});
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [gradeError, setGradeError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [e, q] = await Promise.all([getMyExams(), getQuestions()]);
    setExams(e.data); setQuestions(q.data);
  };

  const save = async () => {
    setError('');
    try { await createExam(form); setModal(false); load(); }
    catch (e) { setError(e.response?.data?.message || 'Xəta'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Silmək?')) return;
    setListError('');
    setBusyId(id);
    try {
      await deleteExam(id);
      load();
    } catch (e) {
      setListError(e.response?.data?.message || 'İmtahan silinmədi, naməlum xəta baş verdi.');
    } finally {
      setBusyId(null);
    }
  };

  const activate = async (id) => {
    setListError('');
    setBusyId(id);
    try { await activateExam(id); load(); }
    catch (e) { setListError(e.response?.data?.message || 'İmtahan aktivləşdirilmədi.'); }
    finally { setBusyId(null); }
  };

  const finish = async (id) => {
    if (!window.confirm('Bitirmək?')) return;
    setListError('');
    setBusyId(id);
    try {
      await finishExam(id);
      load();
    } catch (e) {
      setListError(e.response?.data?.message || 'İmtahan bitirilmədi, naməlum xəta baş verdi.');
    } finally {
      setBusyId(null);
    }
  };

  const openQModal = (exam) => { setQModal(exam); setQModalError(''); };

  const addQ = async (examId, qId) => {
    setQModalError('');
    try {
      await addQuestion(examId, qId);
      const res = await getMyExams();
      setExams(res.data);
      setQModal(res.data.find(e => e.id === examId));
    } catch (e) {
      setQModalError(e.response?.data?.message || 'Sual əlavə edilmədi.');
    }
  };

  const removeQ = async (examId, qId) => {
    setQModalError('');
    try {
      await removeQuestion(examId, qId);
      const res = await getMyExams();
      setExams(res.data);
      setQModal(res.data.find(e => e.id === examId));
    } catch (e) {
      setQModalError(e.response?.data?.message || 'Sual çıxarılmadı, naməlum xəta baş verdi.');
    }
  };

  const openResults = async (exam) => {
    setRModal(exam);
    setGradeError('');
    try {
      const res = await getExamResults(exam.id);
      setResults(res.data);
    } catch (e) {
      setGradeError(e.response?.data?.message || 'Nəticələr yüklənmədi.');
      setResults([]);
    }
  };

  const submitGrade = async (answerId) => {
    setGradeError('');
    try {
      await gradeAnswer(rModal.id, { answerId, score: Number(scores[answerId] || 0) });
      const res = await getExamResults(rModal.id);
      setResults(res.data);
      setGrading(res.data.find(r => r.id === grading?.id));
    } catch (e) {
      setGradeError(e.response?.data?.message || 'Bal verilmədi, naməlum xəta baş verdi.');
    }
  };

  const diffL = { EASY: 'Asan', MEDIUM: 'Orta', HARD: 'Çətin' };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>İmtahanlar</h1>
        <button onClick={() => { setForm({ title: '', duration: 60, easyScore: 1, mediumScore: 2, hardScore: 3 }); setError(''); setModal(true); }} style={btnPrimary}>+ Yeni imtahan</button>
      </div>

      {listError && (
        <div style={{ ...errBox, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{listError}</span>
          <button onClick={() => setListError('')} style={{ ...closeBtn, color: '#dc2626' }}>✕</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {exams.map(exam => (
          <div key={exam.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{exam.title}</h2>
                <span style={{ background: statusColors[exam.status] + '20', color: statusColors[exam.status], padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{statusLabels[exam.status]}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>⏱ {exam.duration} dəq · ❓ {exam.questions?.length || 0} sual · Bal: {exam.easyScore}/{exam.mediumScore}/{exam.hardScore}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => openQModal(exam)} style={btnOutline}>📝 Suallar</button>
              <button onClick={() => openResults(exam)} style={btnOutline}>📊 Nəticələr</button>
              {exam.status === 'DRAFT' && (
                <>
                  <button onClick={() => activate(exam.id)} disabled={busyId === exam.id} style={{ ...btnPrimary, background: '#16a34a', opacity: busyId === exam.id ? 0.6 : 1 }}>▶ Başlat</button>
                  <button onClick={() => remove(exam.id)} disabled={busyId === exam.id} style={{ ...btnOutline, color: '#dc2626', borderColor: '#dc2626', opacity: busyId === exam.id ? 0.6 : 1 }}>
                    {busyId === exam.id ? 'Silinir...' : 'Sil'}
                  </button>
                </>
              )}
              {exam.status === 'ACTIVE' && <button onClick={() => finish(exam.id)} disabled={busyId === exam.id} style={{ ...btnPrimary, background: '#d97706', opacity: busyId === exam.id ? 0.6 : 1 }}>■ Bitir</button>}
            </div>
          </div>
        ))}
        {exams.length === 0 && <p style={{ color: '#94a3b8' }}>Hələ imtahan yoxdur.</p>}
      </div>

      {modal && (
        <div style={overlayStyle}>
          <div style={modalBox}>
            <div style={modalHead}><h2 style={{ margin: 0, fontSize: 16 }}>Yeni imtahan</h2><button onClick={() => setModal(false)} style={closeBtn}>✕</button></div>
            <div style={{ padding: 24 }}>
              {error && <div style={errBox}>{error}</div>}
              <div style={{ marginBottom: 16 }}><label style={labelStyle}>İmtahan adı</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={inputStyle} /></div>
              <div style={{ marginBottom: 16 }}><label style={labelStyle}>Müddət (dəq)</label><input type="number" value={form.duration} onChange={e => setForm({ ...form, duration: +e.target.value })} style={inputStyle} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
                {[['easyScore', 'Asan bal'], ['mediumScore', 'Orta bal'], ['hardScore', 'Çətin bal']].map(([k, l]) => (
                  <div key={k}><label style={labelStyle}>{l}</label><input type="number" value={form[k]} onChange={e => setForm({ ...form, [k]: +e.target.value })} style={inputStyle} /></div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button onClick={() => setModal(false)} style={btnOutline}>Ləğv et</button>
                <button onClick={save} style={btnPrimary}>Yarat</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qModal && (
        <div style={overlayStyle}>
          <div style={{ ...modalBox, maxWidth: 600 }}>
            <div style={modalHead}><h2 style={{ margin: 0, fontSize: 16 }}>{qModal.title} — Suallar</h2><button onClick={() => setQModal(null)} style={closeBtn}>✕</button></div>
            <div style={{ padding: 24, maxHeight: '70vh', overflowY: 'auto' }}>
              {qModalError && <div style={errBox}>{qModalError}</div>}
              <h3 style={{ fontSize: 13, color: '#64748b', margin: '0 0 8px' }}>Əlavə edilmiş</h3>
              {qModal.questions?.map(q => (
                <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#eff6ff', borderRadius: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 13, flex: 1, marginRight: 8 }}>{q.text}</span>
                  <span style={{ fontSize: 12, color: '#64748b', marginRight: 8 }}>{diffL[q.difficulty]}</span>
                  {qModal.status === 'DRAFT' && <button onClick={() => removeQ(qModal.id, q.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}>✕</button>}
                </div>
              ))}
              {qModal.status === 'DRAFT' && (
                <>
                  <h3 style={{ fontSize: 13, color: '#64748b', margin: '16px 0 8px' }}>Əlavə et</h3>
                  {questions.filter(q => !qModal.questions?.find(eq => eq.id === q.id)).map(q => (
                    <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 13, flex: 1, marginRight: 8 }}>{q.text}</span>
                      <span style={{ fontSize: 12, color: '#64748b', marginRight: 8 }}>{diffL[q.difficulty]}</span>
                      <button onClick={() => addQ(qModal.id, q.id)} style={{ ...btnPrimary, fontSize: 12, padding: '4px 10px' }}>+ Əlavə</button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {rModal && (
        <div style={overlayStyle}>
          <div style={{ ...modalBox, maxWidth: 700 }}>
            <div style={modalHead}><h2 style={{ margin: 0, fontSize: 16 }}>{rModal.title} — Nəticələr</h2><button onClick={() => { setRModal(null); setGrading(null); }} style={closeBtn}>✕</button></div>
            <div style={{ padding: 24, maxHeight: '70vh', overflowY: 'auto' }}>
              {gradeError && <div style={errBox}>{gradeError}</div>}
              {!grading ? (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr style={{ background: '#f8fafc' }}>
                    <th style={th}>Tələbə</th><th style={th}>Bal</th><th style={th}>Vəziyyət</th><th style={th}></th>
                  </tr></thead>
                  <tbody>
                    {results.map(r => (
                      <tr key={r.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                        <td style={td}>{r.studentName}</td>
                        <td style={{ ...td, fontWeight: 700, color: '#2563eb' }}>{r.totalScore}</td>
                        <td style={td}><span style={{ color: r.fullyGraded ? '#16a34a' : '#d97706', fontWeight: 600, fontSize: 13 }}>{r.fullyGraded ? '✓ Tam' : '⏳ Gözlənilir'}</span></td>
                        <td style={td}><button onClick={() => setGrading(r)} style={btnOutline}>Detallar</button></td>
                      </tr>
                    ))}
                    {results.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>Nəticə yoxdur</td></tr>}
                  </tbody>
                </table>
              ) : (
                <div>
                  <button onClick={() => setGrading(null)} style={{ ...btnOutline, marginBottom: 16 }}>← Geri</button>
                  <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>{grading.studentName}</h3>
                  {grading.answers?.map(a => (
                    <div key={a.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginBottom: 12 }}>
                      <p style={{ margin: '0 0 8px', fontWeight: 600, fontSize: 14 }}>{a.questionText}</p>
                      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#475569' }}>Cavab: {a.answerText || '—'}</p>
                      {a.questionType === 'OPEN' ? (
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input type="number" value={scores[a.id] ?? a.score} onChange={e => setScores({ ...scores, [a.id]: e.target.value })} style={{ ...inputStyle, width: 80 }} />
                          <button onClick={() => submitGrade(a.id)} style={btnPrimary}>Bal ver</button>
                          {a.graded && <span style={{ color: '#16a34a', fontSize: 12, fontWeight: 600 }}>✓ Qiymətləndirilib</span>}
                        </div>
                      ) : (
                        <span style={{ color: '#16a34a', fontWeight: 600, fontSize: 13 }}>✓ {a.score} bal (avtomatik)</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
const labelStyle = { display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14, color: '#374151' };
const inputStyle = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };
const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 };
const btnPrimary = { padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };
const btnOutline = { padding: '8px 16px', background: '#fff', color: '#475569', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };