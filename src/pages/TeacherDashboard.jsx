import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  Search, CheckCircle, Clock, 
  AlertCircle, FileText, 
  Download, ArrowUpRight, Inbox,
  Trash2
} from 'lucide-react';

const TeacherDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [availableBatches, setAvailableBatches] = useState([]);

  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchAvailableBatches();
  }, []);

  const fetchAvailableBatches = async () => {
    try {
      const res = await axios.get('/api/projects/batches/unique');
      setAvailableBatches(res.data);
    } catch (err) {
      console.error('Failed to fetch batches:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/api/projects/all');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this project and all its artifacts?")) {
      try {
        await axios.delete(`/api/projects/${id}`);
        fetchProjects(); // Refresh
      } catch (err) {
        console.error(err);
        alert("Institutional removal failed. Check console.");
      }
    }
  };

  const handleExportAll = async () => {
    if (projects.length === 0) {
      alert("No projects available to export.");
      return;
    }

    setIsExporting(true);
    try {
      const response = await axios.get('/api/projects/export-all', {
        responseType: 'blob'
      });
      
      // If the response is success but the blob is small, it might be an error encoded as a blob
      if (response.data.size < 100) {
        const text = await response.data.text();
        try {
          const errorMsg = JSON.parse(text);
          if (errorMsg.message) {
            alert(`Export failed: ${errorMsg.message}`);
            setIsExporting(false);
            return;
          }
        } catch (e) {}
      }

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      
      // UNIQUE FILENAME FOR EVERY DOWNLOAD
      const date = new Date();
      const timestamp = `${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}_${date.getHours().toString().padStart(2,'0')}${date.getMinutes().toString().padStart(2,'0')}${date.getSeconds().toString().padStart(2,'0')}`;
      link.setAttribute('download', `Project_Review_Registry_${timestamp}.xlsx`);
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export Error:', err);
      alert('Failed to export report. Check server connectivity.');
    } finally {
      setIsExporting(false);
    }
  };

  const filteredProjects = projects.filter(p => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      p.teamLead?.toLowerCase().includes(searchLower) || 
      p.registrationNumber?.toLowerCase().includes(searchLower) ||
      p.members?.some(m => 
        m.name?.toLowerCase().includes(searchLower) || 
        m.registrationNumber?.toLowerCase().includes(searchLower)
      );
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesBatch = batchFilter === 'All' || p.batch === batchFilter;
    return matchesSearch && matchesStatus && matchesBatch;
  });

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: FileText, color: 'text-blue-600' },
    { label: 'Pending Review', value: projects.filter(p => p.status === 'Submitted' || p.status === 'Pending').length, icon: Clock, color: 'text-amber-500' },
    { label: 'Validated Records', value: projects.filter(p => p.status === 'Approved').length, icon: CheckCircle, color: 'text-emerald-600' },
    { label: 'Needs Revision', value: projects.filter(p => p.status === 'Needs Improvement').length, icon: AlertCircle, color: 'text-rose-600' }
  ];

  if (loading) return <div className="flex-center py-40 h-screen"><div className="loader-ring" /></div>;

  return (
    <div className="main-wrapper">
      <div className="mb-12">
        <div className="header-flex">
           <div>
              <h1 className="section-title" style={{ fontSize: '1.75rem' }}>Project Evaluation</h1>
           </div>
           <button 
              onClick={handleExportAll} 
              className="btn-portal" 
              disabled={isExporting}
              style={{ minWidth: '220px', justifyContent: 'center' }}
           >
              {isExporting ? (
                <>
                  <div className="loader-ring" style={{ width: '12px', height: '12px', borderWidth: '2px', marginRight: '8px' }} />
                  Processing...
                </>
              ) : (
                <>
                  <Download size={14} /> EXPORT PROJECT REVIEW
                </>
              )}
           </button>
        </div>

        <div className="stats-grid">
          {stats.map((s, idx) => (
            <div key={idx} className="stat-card">
               <div className="stat-icon-box" style={{ color: s.color.includes('blue') ? '#2563eb' : s.color.includes('amber') ? '#d97706' : s.color.includes('emerald') ? '#059669' : '#e11d48' }}>
                  <s.icon size={22} />
               </div>
               <div>
                  <p className="stat-label">{s.label}</p>
                  <h3 className="stat-value">{s.value}</h3>
               </div>
            </div>
          ))}
        </div>
      </div>

      <div className="registry-pane">
        <div className="registry-header">
           <div className="registry-search-box">
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                 type="text" 
                 placeholder="Search Lead..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           
           {/* Mobile Status Dropdown */}
           <select 
             className="mobile-status-select"
             value={statusFilter}
             onChange={(e) => setStatusFilter(e.target.value)}
           >
             {['All', 'Submitted', 'Approved', 'Needs Improvement'].map(s => (
               <option key={s} value={s}>{s}</option>
             ))}
           </select>

           <div className="filter-group desktop-only">
              {['All', 'Submitted', 'Approved', 'Needs Improvement'].map(s => (
                 <button 
                    key={s} 
                    onClick={() => setStatusFilter(s)}
                    className={`filter-btn ${statusFilter === s ? 'filter-btn-active' : ''}`}
                 >
                    {s}
                 </button>
              ))}
           </div>

           <div className="filter-group" style={{ marginLeft: 'auto' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', marginRight: '0.5rem', textTransform: 'uppercase' }}>Batch:</span>
              <select 
                className="form-input" 
                style={{ width: 'auto', padding: '0.25rem 2rem 0.25rem 0.75rem', height: '32px', fontSize: '11px' }}
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
              >
                <option value="All">All Batches</option>
                {availableBatches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
           </div>
        </div>

        <div style={{ flex: 1 }}>
          <table className="official-table">
            <thead>
              <tr>
                <th>Project Details</th>
                <th className="hide-tablet">Team Members</th>
                <th className="hidden-mobile">Submitted Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }} className="hidden-mobile">Review</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length > 0 ? filteredProjects.map((p) => (
                <tr key={p._id}>
                  <td>
                     <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                           <div style={{ width: '28px', height: '28px', background: '#f8fafc', borderRadius: '4px', fontSize: '10px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #e2e8f0', textTransform: 'uppercase' }} className="hidden-mobile">{p.teamLead?.charAt(0)}</div>
                           <span style={{ fontWeight: '700', color: '#0f172a' }}>{p.teamLead}</span>
                        </div>
                        <span style={{ fontSize: '9px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>ID: {p.projectNumber || '1'} | {p.registrationNumber} | BATCH: {p.batch || '2024'}</span>
                        
                        {/* Mobile Actions Overlay/Stack */}
                        <div className="mobile-actions-stack" style={{ display: 'none', gap: '1rem', marginTop: '0.75rem' }}>
                           <Link to={`/project/${p._id}`} className="link-text" style={{ fontStyle: 'italic', fontSize: '10px' }}>
                             Make Review <ArrowUpRight size={10} />
                           </Link>
                           <button onClick={() => handleDelete(p._id)} style={{ border: 'none', background: 'none', color: '#94a3b8', padding: 0 }}><Trash2 size={12} /></button>
                        </div>
                     </div>
                  </td>
                  <td className="hide-tablet" style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>
                     {p.members?.map(m => m.name).join(', ')}
                  </td>
                  <td className="hidden-mobile" style={{ color: '#94a3b8' }}>
                     {new Date(p.submittedAt).toLocaleDateString('en-GB')}
                  </td>
                  <td>
                    <span className={`status-badge ${
                      p.status === 'Approved' ? 'status-approved' : 
                      p.status === 'Needs Improvement' ? 'status-needs' : 
                      'status-pending'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }} className="hidden-mobile">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '1.5rem' }}>
                       <Link 
                         to={`/project/${p._id}`}
                         className="link-text"
                         style={{ fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px' }}
                       >
                         Make Review <ArrowUpRight size={14} />
                       </Link>
                       <button 
                         onClick={() => handleDelete(p._id)}
                         style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
                       >
                         <Trash2 size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ padding: '6rem 0', textAlign: 'center' }}>
                     <div style={{ opacity: 0.2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Inbox size={60} strokeWidth={1} />
                        <p style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: '1rem' }}>NO RECORDS FOUND</p>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
