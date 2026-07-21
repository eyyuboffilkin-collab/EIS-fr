import { useEffect, useState } from 'react';
import { getActiveExams, startExam, submitAnswer, submitExam } from '../../api/exams';
import Layout from '../../components/Layout';

export default function StudentExams() {
  const [exams, setExams] = useState([]);
  const [active, setActive] = useState(null);
  const [result, setResult] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [listError, setListError] = useState('');
  const [startingId, setStartingId] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(interval); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const load = async () => {
    try {
      const res = await getActiveExams();
      setExams(res.data);
    } catch (e) {
      setListError(e.response?.data?.message || 'İmtahanlar yüklənmədi.');
    }
  };

  // Serverin bildiyi son tarix (exam.startTime + duration) esasinda qalan
  // vaxti hesabla — hemin telebe ne vaxt basladigindan asili olmayaraq,
  // butun telebeler ucun ortaq deadline budur.
  const computeTimeLeft = (exam) => {
    if (!exam.startTime) return exam.duration * 60;
    const deadline = new Date(exam.startTime).getTime() + exam.duration * 60000;
    return Math.max(0, Math.floor((deadline - Date.now()) / 1000));
  };

  const start = async (exam) => {
    setListError('');
    setStartingId(exam.id);
    try {
      const res = await startExam(exam.id);

      if (res.data.submittedAt) {
        setListError(`"${exam.title}" imtahanını artıq təqdim etmisiniz. Nəticəni "Nəticələrim" bölməsindən görə bilərsiniz.`);
        return;
      }

      // Evvelki cavablar varsa (yeniden qoshulma) onlari geri yukle
      const restoredAnswers = {};
      (res.data.answers || []).forEach(a => { restoredAnswers[a.questionId] = a.answerText; });

      setResult(res.data);
      setActive(exam);
      setAnswers(restoredAnswers);
      setTimeLeft(computeTimeLeft(exam));
    } catch (e) {
      setListError(e.response?.data?.message || 'İmtahan başladılmadı, naməlum xəta baş verdi.');
    } finally {
      setStartingId(null);
    }
  };

  const saveAnswer = async (questionId, answerText) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerText }));
    try {
      await submitAnswer(active.id, { questionId, answerText });
    } catch (e) {
      // Vaxt bitibse backend avtomatik teqdim edir — bunu telebeye bildirmek lazimdir
      if (e.response?.data?.message) {
        setSubmitError(e.response.data.message);
        setActive(null);
      }
    }
  };

  const handleSubmit = async () => {
    if (!active) return;
    try {
      const res = await submitExam(active.id);
      setResult(res.data);
      setActive(null);
      setSubmitError('');
      alert('İmtahan təqdim edildi! Bal: ' + res.data.totalScore);
    } catch (e) {
      setActive(null);
      setSubmitError(e.response?.data?.message || 'İmtahan təqdim edilmədi, naməlum xəta baş verdi.');
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (active) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: '16px 24px', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{active.title}</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>{active.questions?.length} sual</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Qalan vaxt</p>
            <p style={{ margin: 0, fontSize: 24, fontWeight: 700, fontFamily: 'monospace', color: timeLeft < 300 ? '#dc2626' : '#2563eb' }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </p>
          </div>
        </div>

        {active.questions?.map((q, idx) => (
          <div key={q.id} style={{ background: '#fff', border: `2px solid ${answers[q.id] ? '#3b82f6' : '#e2e8f0'}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <p style={{ fontWeight: 600, marginBottom: 12 }}>{idx + 1}. {q.text}</p>
            {q.type === 'TEST' ? (
              ['A', 'B', 'C', 'D'].map(opt => (
                <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: `1.5px solid ${answers[q.id] === opt ? '#3b82f6' : '#e2e8f0'}`, borderRadius: 8, marginBottom: 8, cursor: 'pointer', background: answers[q.id] === opt ? '#eff6ff' : '#fff' }}>
                  <input type="radio" name={`q-${q.id}`} value={opt} checked={answers[q.id] === opt} onChange={() => saveAnswer(q.id, opt)} />
                  <span><b>{opt})</b> {q[`option${opt}`]}</span>
                </label>
              ))
            ) : (
              <textarea value={answers[q.id] || ''} onChange={e => saveAnswer(q.id, e.target.value)}
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, minHeight: 100, boxSizing: 'border-box', resize: 'vertical' }}
                placeholder="Cavabınızı yazın..." />
            )}
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button onClick={() => { if (window.confirm('İmtahanı təqdim etmək istəyirsiniz?')) handleSubmit(); }}
            style={{ padding: '12px 32px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
            ✓ Təqdim et
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 style={{ margin: '0 0 24px', fontSize: 24, fontWeight: 700 }}>Aktiv İmtahanlar</h1>

      {(listError || submitError) && (
        <div style={{ ...errBox, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{listError || submitError}</span>
          <button onClick={() => { setListError(''); setSubmitError(''); }} style={{ ...closeBtn, color: '#dc2626' }}>✕</button>
        </div>
      )}

      {exams.length === 0 && <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 40, textAlign: 'center', color: '#94a3b8' }}>Aktiv imtahan yoxdur</div>}
      {exams.map(exam => (
        <div key={exam.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700 }}>{exam.title}</h2>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>⏱ {exam.duration} dəqiqə · ❓ {exam.questions?.length || 0} sual</p>
          </div>
          <button
            onClick={() => start(exam)}
            disabled={startingId === exam.id}
            style={{ padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', opacity: startingId === exam.id ? 0.6 : 1 }}
          >
            {startingId === exam.id ? 'Yüklənir...' : '▶ Başla'}
          </button>
        </div>
      ))}
    </Layout>
  );
}

const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, fontSize: 14 };
const closeBtn = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' };