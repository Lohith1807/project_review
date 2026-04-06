import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  SquareAsterisk, LayoutGrid, Users2, ShieldCheck, 
  Settings, LogOut, ChevronRight, GraduationCap,
  Sparkles, History, Search
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <aside className="sidebar">
      {/* Brand Identity */}
      <div className="flex items-center gap-3 px-2 mb-10 group cursor-pointer transition-transform hover:scale-[1.02]">
        <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-md">
           <img src="/logo.jpg" alt="Registry Logo" style={{ width: '28px', height: '28px', borderRadius: '4px' }} />
        </div>
        <div className="flex flex-col nav-text">
           <span className="font-bold text-sm tracking-tight">ProjectReview</span>
           <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">Official Portal</span>
        </div>
      </div>

      {/* Global Command */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#121212] border border-border-subtle rounded-md mb-8 nav-text hover:border-border-hover transition-colors shadow-inner">
         <Search size={14} className="text-text-muted" />
         <span className="text-xs text-text-muted font-medium">Search Dossiers...</span>
      </div>

      {/* Main Navigation */}
      <nav className="flex flex-col gap-1.5 flex-1">
        <p className="text-[10px] uppercase font-bold text-text-muted tracking-widest px-3 mb-2 nav-text">Main Hub</p>
        
        {[
          { label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
          { label: 'Recent Activity', path: '/history', icon: History },
        ].map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group
               ${isActive ? 'bg-[#18181b] text-text-primary border border-border-subtle' : 'text-text-secondary hover:text-text-primary hover:bg-[#121212]'}`
            }
          >
            <item.icon size={18} className="group-hover:scale-110 transition-transform" />
            <span className="nav-text flex-1">{item.label}</span>
            <ChevronRight size={12} className="nav-text opacity-0 group-hover:opacity-40 transition-opacity" />
          </NavLink>
        ))}

        <div className="mt-8">
           <p className="text-[10px] uppercase font-bold text-text-muted tracking-widest px-3 mb-2 nav-text">Organization</p>
           {[
             { label: 'Members', path: '/members', icon: Users2 },
             { label: 'Settings', path: '/settings', icon: Settings },
           ].map((item) => (
             <NavLink
               key={item.path}
               to={item.path}
               className={({ isActive }) => 
                 `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group
                  ${isActive ? 'bg-[#18181b] text-text-primary' : 'text-text-secondary hover:bg-[#121212]'}`
               }
             >
               <item.icon size={18} />
               <span className="nav-text">{item.label}</span>
             </NavLink>
           ))}
        </div>
      </nav>

      {/* User Information Profile Section */}
      <div className="pt-6 border-t border-border-subtle flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2 group">
          <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent font-bold text-xs ring-4 ring-accent/5 group-hover:scale-110 transition-transform">
             {user.name.charAt(0)}
          </div>
          <div className="flex flex-col nav-text overflow-hidden">
             <span className="text-xs font-bold truncate text-text-primary">{user.name}</span>
             <span className="text-[9px] uppercase font-bold text-text-muted tracking-tighter">Academic {user.role}</span>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-red-400/80 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-all group w-full"
        >
          <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="nav-text">Sign Out Engine</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
