import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import { LogOut } from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <header className="header-main" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', padding: '0 2rem' }}>
      {/* Left Spacer (Desktop balancing) */}
      <div className="header-spacer" style={{ visibility: 'hidden' }}>Spacer</div>

      {/* Center Title */}
      <div className="header-title-box" style={{ textAlign: 'center' }}>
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

      {/* Right Controls: single horizontal row on desktop, Name left + stacked Theme/Logout right on mobile */}
      <div className="header-controls">
        <div className="header-user-info">
          <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-title)', textTransform: 'uppercase' }}>{user.name}</span>
          <span style={{ fontSize: '9px', fontWeight: '700', color: '#e11d48', opacity: 0.85, textTransform: 'uppercase' }}>{user.role === 'teacher' ? 'Faculty' : 'Student'}</span>
        </div>
        <div className="header-actions">
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="btn-portal btn-logout"
            style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '10px', height: 'auto' }}
          >
            <LogOut size={12} style={{ marginRight: '6px' }} /> LOGOUT
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
