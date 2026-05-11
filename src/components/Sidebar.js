import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menus = {
  ADMIN: [
    { to: '/admin/users', label: '👥 İstifadəçilər' },
    { to: '/admin/classes', label: '🏫 Siniflər' },
  ],
  TEACHER: [
    { to: '/teacher/questions', label: '❓ Suallar' },
    { to: '/teacher/exams', label: '📝 İmtahanlar' },
    { to: '/teacher/results', label: '📊 Nəticələr' },
  ],
  STUDENT: [
    { to: '/student/exams', label: '📋 İmtahanlar' },
    { to: '/student/results', label: '🏆 Nəticələrim' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ width: 220, minHeight: '100vh', background: '#1e293b', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #334155' }}>
        <h2 style={{ color: '#60a5fa', margin: 0 }}>EİS</h2>
        <p style={{ color: '#94a3b8', fontSize: 12, margin: '4px 0 0' }}>Elektron İmtahan</p>
      </div>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #334155' }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{user?.name}</p>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: 12 }}>{user?.role}</p>
      </div>
      <nav style={{ flex: 1, padding: '12px 8px' }}>
        {(menus[user?.role] || []).map(link => (
          <NavLink key={link.to} to={link.to}
            style={({ isActive }) => ({
              display: 'block', padding: '10px 16px', borderRadius: 8,
              marginBottom: 4, textDecoration: 'none', fontSize: 14,
              background: isActive ? '#2563eb' : 'transparent',
              color: isActive ? '#fff' : '#cbd5e1',
            })}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div style={{ padding: '12px 8px', borderTop: '1px solid #334155' }}>
        <button onClick={handleLogout}
          style={{ width: '100%', padding: '10px 16px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', borderRadius: 8, fontSize: 14 }}>
          🚪 Çıxış
        </button>
      </div>
    </div>
  );
}