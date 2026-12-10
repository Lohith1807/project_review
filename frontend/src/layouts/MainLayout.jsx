import React from 'react';
import Header from '../components/Header';
import ThemeToggle from '../components/ThemeToggle';
import useAuth from '../hooks/useAuth';

const MainLayout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: 'var(--bg-main)' }} className={!user ? 'auth-layout' : ''}>
      {user ? <Header /> : <ThemeToggle floating />}
      <main style={{ width: '100%', paddingTop: user ? '100px' : 0 }} className={!user ? 'max-auth' : ''}>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
