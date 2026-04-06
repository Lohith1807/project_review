import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LogOut, Terminal
} from 'lucide-react';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <header className="header-main" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', padding: '0 2rem' }}>
      {/* Left Spacer */}
      <div style={{ visibility: 'hidden' }}>Spacer</div>

      {/* Center Title */}
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '14px', 
          fontWeight: '900', 
          color: 'var(--primary-color)', 
          letterSpacing: '0.3em',
          margin: 0,
          textTransform: 'uppercase'
        }}>
          Project Verification and Evaluation
        </h1>
      </div>

      {/* Right User Controls */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
           <span style={{ fontSize: '11px', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase' }}>{user.name}</span>
           <span style={{ fontSize: '9px', fontWeight: '700', color: '#e11d48', opacity: 0.8, textTransform: 'uppercase' }}>{user.role === 'teacher' ? 'Faculty' : 'Student'}</span>
        </div>
        <button 
          onClick={handleLogout}
          className="btn-portal"
          style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '10px', height: 'auto', background: '#0f172a' }}
        >
          <LogOut size={12} style={{ marginRight: '6px' }} /> LOGOUT
        </button>
      </div>
    </header>
  );
};

export default Header;
