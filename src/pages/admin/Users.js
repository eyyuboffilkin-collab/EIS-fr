import { useEffect, useState } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from '../../api/users';
import Layout from '../../components/Layout';

const roles = ['ADMIN', 'TEACHER', 'STUDENT'];
const roleLabels = { ADMIN: 'Admin', TEACHER: 'Müəllim', STUDENT: 'Tələbə' };
const roleColors = { ADMIN: '#7c3aed', TEACHER: '#1d4ed8', STUDENT: '#15803d' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const res = await getUsers();
    setUsers(res.data);
  };

  const openCreate = () => { setEditing(null); setForm({ name: '', email: '', password: '', role: 'STUDENT' }); setError(''); setModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setError(''); setModal(true); };

  const save = async () => {
    setError('');
    try {
      editing ? await updateUser(editing.id, form) : await createUser(form);
      setModal(false); load();
    } catch (e) { setError(e.response?.data?.message || 'Xəta'); }
  };

  const remove = async (id) => {
    if (!window.confirm('Silmək istəyirsiniz?')) return;
    setListError('');
    setDeletingId(id);
    try {
      await deleteUser(id);
      load();
    } catch (e) {
      setListError(e.response?.data?.message || 'İstifadəçi silinmədi, naməlum xəta baş verdi.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>İstifadəçilər</h1>
        <button onClick={openCreate} style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>+ Yeni</button>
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
              <th style={th}>Ad</th><th style={th}>Email</th><th style={th}>Rol</th><th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                <td style={td}>{u.name}</td>
                <td style={{ ...td, color: '#64748b' }}>{u.email}</td>
                <td style={td}><span style={{ background: roleColors[u.role] + '20', color: roleColors[u.role], padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{roleLabels[u.role]}</span></td>
                <td style={{ ...td, textAlign: 'right' }}>
                  <button onClick={() => openEdit(u)} style={btnOutline}>Düzəliş</button>
                  <button
                    onClick={() => remove(u.id)}
                    disabled={deletingId === u.id}
                    style={{ ...btnOutline, color: '#dc2626', borderColor: '#dc2626', marginLeft: 8, opacity: deletingId === u.id ? 0.6 : 1 }}
                  >
                    {deletingId === u.id ? 'Silinir...' : 'Sil'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={overlay}>
          <div style={modalBox}>
            <div style={modalHead}>
              <h2 style={{ margin: 0, fontSize: 16 }}>{editing ? 'Düzəliş et' : 'Yeni istifadəçi'}</h2>
              <button onClick={() => setModal(false)} style={closeBtn}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              {error && <div style={errBox}>{error}</div>}
              {['name', 'email'].map(f => (
                <div key={f} style={{ marginBottom: 16 }}>
                  <label style={label}>{f === 'name' ? 'Ad' : 'Email'}</label>
                  <input value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} style={input} />
                </div>
              ))}
              <div style={{ marginBottom: 16 }}>
                <label style={label}>Şifrə {editing && '(boş buraxın — dəyişməz)'}</label>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={input} />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={label}>Rol</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={input}>
                  {roles.map(r => <option key={r} value={r}>{roleLabels[r]}</option>)}
                </select>
              </div>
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
const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 };
const modalBox = { background: '#fff', borderRadius: 16, width: '100%', maxWidth: 480, boxShadow: '0 25px 50px rgba(0,0,0,0.2)' };
const modalHead = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' };
const closeBtn = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' };
const label = { display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14, color: '#374151' };
const input = { width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };
const errBox = { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 };
const btnPrimary = { padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };
const btnOutline = { padding: '8px 16px', background: '#fff', color: '#475569', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };