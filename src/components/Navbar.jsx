import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, LogOut, LayoutDashboard, UserCircle2, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="official-navbar sticky top-0 z-50 transition-all duration-300">
      <div className="container flex items-center justify-between w-full h-full">
        {/* Logo & Identity */}
        <Link to="/" className="flex items-center gap-2 group transition-transform duration-300 hover:scale-[1.02]">
          <div className="p-1 px-2">
            <img src="/logo.jpg" alt="Institutional Branding" style={{ width: '40px', height: 'auto', borderRadius: '4px' }} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Project<span className="text-brand-primary">Review</span>
          </span>
        </Link>

        {/* Global Navigation */}
        {user && (
          <div className="hidden md:flex items-center gap-1 ml-12">
            {[
              { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
            ].map((item) => (
              <Link 
                key={item.path}
                to={item.path} 
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 
                  ${isActive(item.path) 
                    ? 'bg-blue-50 text-brand-primary' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right Actions Profile */}
        <div className="flex items-center gap-4">
          {!user ? (
            <div className="flex gap-2">
              <Link to="/login" className="btn btn-outline border-none text-slate-600">Sign In</Link>
              <Link to="/register" className="btn btn-primary px-6">Get Started</Link>
            </div>
          ) : (
            <div className="flex items-center gap-4 border-l border-slate-200 pl-6 h-12">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end text-right hidden sm:flex">
                  <span className="text-sm font-semibold text-slate-900">{user.name}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.role}</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex-center text-slate-400 overflow-hidden group hover:border-brand-primary transition-colors cursor-pointer">
                  <UserCircle2 size={32} />
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all duration-300"
                title="Logout Account"
              >
                <LogOut size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
