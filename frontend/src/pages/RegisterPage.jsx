import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'teacher' ? '/teacher' : '/student');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const registeredUser = await register({ name, email, password, role });
      navigate(registeredUser.role === 'teacher' ? '/teacher' : '/student');
    } catch (err) {
      setError(err.message || 'Access Denied: Registration Incomplete');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-auth">
      <div className="evidence-card">
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <img src="/logo.jpg" alt="Logo" style={{ width: '64px', height: '64px', borderRadius: '1rem', boxShadow: 'var(--shadow-md)' }} />
          </div>
          <h1 className="title-primary">Account Registration</h1>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-red-50 border border-red-100 rounded text-red-600 text-[11px] font-bold flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name (as per Records)</label>
            <input
              type="text"
              className="form-input"
              placeholder="Full name as per records"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Official Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="mail@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Security Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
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

          <button
            type="submit"
            disabled={isLoading}
            className="btn-portal mt-4"
          >
            {isLoading ? 'Initiating Registry Entry...' : 'Create Account'}
          </button>
        </form>

        <div className="footer-text">
          Already registered? <Link to="/login" className="link-text ml-1">Login to Official Portal</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
