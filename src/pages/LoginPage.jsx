import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Auto-redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'teacher' ? '/teacher' : '/student');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      navigate(user.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      // PRO LEVEL LOGGING: Tell the user exactly what is happening
      const detailedError = err.response?.data?.message 
        || err.response?.data?.msg 
        || err.message 
        || "Unknown Protocol Handshake Error";
      setError(detailedError);
      console.error("AXIOS_FAILURE_REDACTED", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    <div className="max-auth">
      <div className="evidence-card">
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <img src="/logo.jpg" alt="Logo" style={{ width: '64px', height: '64px', borderRadius: '1rem', boxShadow: 'var(--shadow-md)' }} />
          </div>
          <h1 className="title-primary">Project Verification</h1>
          <h1 className="title-primary">& Evaluation Portal</h1>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-red-50 border border-red-100 rounded text-red-600 text-[11px] font-bold flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Official Email ID</label>
            <input
              type="email"
              className="form-input"
              placeholder="Enter your registered credentials"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Security Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-input password-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex-row-center">
            <label className="checkbox-label">
              <input type="checkbox" style={{ width: '1rem', height: '1rem' }} />
              <span>Remember this device</span>
            </label>
            <button 
              type="button" 
              onClick={() => setShowForgotModal(true)} 
              className="link-text"
              style={{ background: 'none', border: 'none', padding: 0 }}
            >
              Forgot Credentials?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-portal btn-full"
            style={{ marginTop: '2rem' }}
          >
            {isLoading ? "Validating Session..." : "Login to portal"}
          </button>
        </form>
        <div className="footer-text">
          Don't Have account? <Link to="/register" className="link-text ml-1">Create Account</Link>
        </div>
      </div>
    </div>

      {showForgotModal && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="modal-overlay" 
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowForgotModal(false);
          }}
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="modal-content"
          >
            <button 
              type="button"
              className="modal-close" 
              onClick={() => setShowForgotModal(false)}
            >
              <X size={20} />
            </button>
            <h2 className="modal-title">Account Recovery</h2>
            <div className="modal-body">
              <p>Module under maintenance.For security reasons, credential recovery is handled directly by the portal administrator. Please reach out to:</p>
            </div>
            <a 
              href="mailto:lohithreddy1819@gmail.com" 
              className="contact-email"
            >
              lohithreddy1819@gmail.com
            </a>
            <p style={{ marginTop: '1.5rem', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              System Administrator: Lohith Reddy
            </p>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};

export default LoginPage;
