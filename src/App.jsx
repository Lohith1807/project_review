import React, { useState, useEffect, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import ProjectDetails from './pages/ProjectDetails';

// Components
import Header from './components/Header';
import PrivateRoute from './components/PrivateRoute';

const pageVariants = {
  initial: { opacity: 0, scale: 0.99 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.99 }
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

const AppLayout = () => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100vh', background: 'white' }}>
      <div className="loader-ring" />
    </div>
  );

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#fafafa' }} className={!user ? 'auth-layout' : ''}>
      {user && <Header />}
      
      <main style={{ width: '100%', paddingTop: user ? '100px' : 0 }} className={!user ? 'max-auth' : ''}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route path="/login" element={
              <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><LoginPage /></motion.div>
            } />
            <Route path="/register" element={
              <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><RegisterPage /></motion.div>
            } />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <PrivateRoute><DashboardRedirect /></PrivateRoute>
            } />
            
            <Route path="/student" element={
              <PrivateRoute role="student">
                <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><StudentDashboard /></motion.div>
              </PrivateRoute>
            } />
            
            <Route path="/teacher" element={
              <PrivateRoute role="teacher">
                <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><TeacherDashboard /></motion.div>
              </PrivateRoute>
            } />
            
            <Route path="/project/:id" element={
              <PrivateRoute>
                <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><ProjectDetails /></motion.div>
              </PrivateRoute>
            } />

            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
};

const DashboardRedirect = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'teacher') return <Navigate to="/teacher" />;
  return <Navigate to="/student" />;
};

export default App;
