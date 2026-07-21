import { useEffect, useState } from 'react';
import { getClasses, createClass, deleteClass, addStudent, removeStudent, addTeacher, removeTeacher } from '../../api/classes';
import { getUsers } from '../../api/users';
import Layout from '../../components/Layout';

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');
  const [createError, setCreateError] = useState('');
  const [selected, setSelected] = useState(null);
  const [addType, setAddType] = useState(null);
  const [addId, setAddId] = useState('');
  const [addError, setAddError] = useState('');
  const [listError, setListError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [c, u] = await Promise.all([getClasses(), getUsers()]);
    setClasses(c.data); setUsers(u.data);
  };

  const create = async () => {
    if (!name.trim()) return;
    setCreateError('');
    try {
      await createClass({ name });
      setModal(false); setName(''); load();
    } catch (e) {
      setCreateError(e.response?.data?.message || 'Sinif yaradılmadı.');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Silmək istəyirsiniz?')) return;
    setListError('');
    setDeletingId(id);
    try {
      await deleteClass(id);
      load();
    } catch (e) {
      setListError(e.response?.data?.message || 'Sinif silinmədi, naməlum xəta baş verdi.');
    } finally {
      setDeletingId(null);
    }
  };

  const openDetail = (cls) => { setSelected(cls); setAddType(null); setAddId(''); setAddError(''); };

  const addMember = async () => {
    if (!addId) return;
    setAddError('');
    try {
      if (addType === 'student') await addStudent(selected.id, addId);
      else await addTeacher(selected.id, addId);
      setAddType(null); setAddId('');
      const res = await getClasses();
      setClasses(res.data);
      setSelected(res.data.find(c => c.id === selected.id));
    } catch (e) {
      setAddError(e.response?.data?.message || 'Əlavə edilmədi.');
    }
  };

  const removeMember = async (memberId, type) => {
    setAddError('');
    try {
      if (type === 'student') await removeStudent(selected.id, memberId);
      else await removeTeacher(selected.id, memberId);
      const res = await getClasses();
      setClasses(res.data);
      setSelected(res.data.find(c => c.id === selected.id));
    } catch (e) {
      setAddError(e.response?.data?.message || 'Çıxarılmadı, naməlum xəta baş verdi.');
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Siniflər</h1>
        <button onClick={() => { setModal(true); setCreateError(''); }} style={btnPrimary}>+ Yeni sinif</button>
      </div>

      {listError && (
        <div style={{ ...errBox, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{listError}</span>
          <button onClick={() => setListError('')} style={{ ...closeBtn, color: '#dc2626' }}>✕</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {classes.map(cls => (
          <div key={cls.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>{cls.name}</h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => openDetail(cls)} style={btnOutline}>Detallar</button>
                <button
                  onClick={() => remove(cls.id)}
                  disabled={deletingId === cls.id}
                  style={{ ...btnOutline, color: '#dc2626', borderColor: '#dc2626', opacity: deletingId === cls.id ? 0.6 : 1 }}
                >
                  {deletingId === cls.id ? 'Silinir...' : 'Sil'}
                </button>
              </div>
            </div>
            <p style={{ color: '#64748b', fontSize: 14, marginTop: 8 }}>👩‍🎓 {cls.students?.length || 0} tələbə · 👨‍🏫 {cls.teachers?.length || 0} müəllim</p>
          </div>
        ))}
        {classes.length === 0 && <p style={{ color: '#94a3b8' }}>Hələ sinif yoxdur.</p>}
      </div>

      {modal && (
        <div style={overlayStyle}>
          <div style={modalBox}>
            <div style={modalHead}><h2 style={{ margin: 0, fontSize: 16 }}>Yeni sinif</h2><button onClick={() => setModal(false)} style={closeBtn}>✕</button></div>
            <div style={{ padding: 24 }}>
              {createError && <div style={errBox}>{createError}</div>}
              <label style={labelStyle}>Sinif adı</label>
              <input value={name} onChange={e => setName(e.target.value)} style={inputStyle} placeholder="məs: 12-A" />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                <button onClick={() => setModal(false)} style={btnOutline}>Ləğv et</button>
                <button onClick={create} style={btnPrimary}>Yarat</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div style={overlayStyle}>
          <div style={{ ...modalBox, maxWidth: 580 }}>
            <div style={modalHead}><h2 style={{ margin: 0, fontSize: 16 }}>{selected.name}</h2><button onClick={() => setSelected(null)} style={closeBtn}>✕</button></div>
            {addError && <div style={{ ...errBox, margin: '0 24px 16px' }}>{addError}</div>}
            <div style={{ padding: '0 24px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {[{ type: 'student', label: '👩‍🎓 Tələbələr', members: selected.students }, { type: 'teacher', label: '👨‍🏫 Müəllimlər', members: selected.teachers }].map(({ type, label, members }) => (
                <div key={type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <strong style={{ fontSize: 14 }}>{label}</strong>
                    <button onClick={() => { setAddType(type); setAddId(''); setAddError(''); }} style={{ ...btnOutline, fontSize: 12, padding: '4px 10px' }}>+ Əlavə</button>
                  </div>
                  {members?.map(m => (
                    <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#f8fafc', borderRadius: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 14 }}>{m.name}</span>
                      <button onClick={() => removeMember(m.id, type)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}>✕</button>
                    </div>
                  ))}
                  {!members?.length && <p style={{ color: '#94a3b8', fontSize: 13 }}>Yoxdur</p>}
                </div>
              ))}
            </div>
            {addType && (
              <div style={{ padding: '0 24px 24px' }}>
                <select value={addId} onChange={e => setAddId(e.target.value)} style={inputStyle}>
                  <option value="">— Seçin —</option>
                  {users.filter(u => u.role === addType.toUpperCase()).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button onClick={addMember} style={btnPrimary}>Əlavə et</button>
                  <button onClick={() => setAddType(null)} style={btnOutline}>Ləğv</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}

const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 };
const modalBox = { background: '#fff', borderRadius: 16, width: '100%', maxWidth: 480, boxShadow: '0 25px 50px rgba(0,0,0,0.2)' };
const modalHead = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' };
const closeBtn = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' };
const labelStyle = { display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14, color: '#374151' };
const inputStyle = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };
const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 };
const btnPrimary = { padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };
const btnOutline = { padding: '8px 16px', background: '#fff', color: '#475569', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };