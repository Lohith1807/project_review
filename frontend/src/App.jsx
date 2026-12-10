import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { DialogProvider } from './context/DialogContext';
import useAuth from './hooks/useAuth';
import { AnimatePresence, motion } from 'framer-motion';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import ProjectDetails from './pages/ProjectDetails';

import MainLayout from './layouts/MainLayout';
import PrivateRoute from './components/PrivateRoute';
import { DashboardSkeleton } from './components/Skeleton';

const pageVariants = {
  initial: { opacity: 0, scale: 0.99 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.99 }
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <DialogProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </DialogProvider>
      </ThemeProvider>
    </Router>
  );
}

const AppRoutes = () => {
  const { loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ width: '100%', minHeight: '100vh', background: 'var(--bg-main)', paddingTop: '90px' }}>
        <DashboardSkeleton showStats />
      </div>
    );
  }

  return (
    <MainLayout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={
            <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><LoginPage /></motion.div>
          } />
          <Route path="/register" element={
            <motion.div initial="initial" animate="animate" exit="exit" variants={pageVariants}><RegisterPage /></motion.div>
          } />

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
    </MainLayout>
  );
};

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (user?.role === 'teacher') return <Navigate to="/teacher" />;
  return <Navigate to="/student" />;
};

export default App;
