import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext, getFileUrl } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Edit3, Github, FileText, Image as ImageIcon, Plus, 
  CheckCircle, Clock, AlertCircle, Sparkles,
  ArrowUpRight, ShieldCheck, ClipboardList, Inbox, Trash2,
  Search, ChevronLeft
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // 'list', 'form', 'details'
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableBatches, setAvailableBatches] = useState([]);
  
  const [formData, setFormData] = useState({
    teamLead: '',
    registrationNumber: '',
    memberCount: 2,
    members: [
      { name: '', registrationNumber: '', email: '' },
      { name: '', registrationNumber: '', email: '' }
    ],
    githubLink: '',
    deploymentLink: '',
    deadline: '',
    batch: ''
  });

  const [files, setFiles] = useState({
    initialImage: null,
    finalImage: null,
    report: null
  });

  useEffect(() => {
    fetchMyProjects();
    fetchAvailableBatches();
  }, []);

  const fetchAvailableBatches = async () => {
    try {
      const res = await axios.get('/api/projects/batches/unique');
      if (res.data && res.data.length > 0) {
        setAvailableBatches(res.data.sort());
      }
    } catch (err) {
      console.error('Failed to fetch batches:', err);
    }
  };

  const fetchMyProjects = async () => {
    try {
      const res = await axios.get('/api/projects/my');
      setProjects(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
    const MAX_REPORT_SIZE = 8 * 1024 * 1024; // 8MB

    if (e.target.name === 'report') {
      if (file.size > MAX_REPORT_SIZE) {
        alert('File Too Large: Reports must be under 8MB for stable database storage.');
        e.target.value = '';
        return;
      }
    } else if (file.size > MAX_IMAGE_SIZE) {
      alert('Image Too Large: Please use a compressed image or screenshot under 2MB.');
      e.target.value = '';
      return;
    }

    setFiles({ ...files, [e.target.name]: file });
  };

  const handleMemberCountChange = (e) => {
    const count = parseInt(e.target.value);
    const newMembers = [...formData.members];
    if (count > newMembers.length) {
      while (newMembers.length < count) newMembers.push({ name: '', registrationNumber: '', email: '' });
    } else {
      newMembers.splice(count);
    }
    setFormData({ ...formData, memberCount: count, members: newMembers });
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...formData.members];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData({ ...formData, members: newMembers });
  };

  const resetForm = () => {
    setFormData({
      teamLead: user?.name || '',
      registrationNumber: '',
      memberCount: 2,
      members: [
        { name: '', registrationNumber: '', email: '' },
        { name: '', registrationNumber: '', email: '' }
      ],
      githubLink: '',
      deploymentLink: '',
      deadline: '',
      batch: ''
    });
    setFiles({ initialImage: null, finalImage: null, report: null });
    setIsEditing(false);
  };

  const startNewSubmission = () => {
    resetForm();
    setView('form');
  };

  const editProject = (p) => {
    setFormData({
      teamLead: p.teamLead,
      registrationNumber: p.registrationNumber || '',
      memberCount: p.members?.length || 2,
      members: p.members?.map(m => ({
        name: m.name || '',
        registrationNumber: m.registrationNumber || '',
        email: m.email || ''
      })) || [],
      githubLink: p.githubLink,
      deploymentLink: p.deploymentLink || '',
      deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
      batch: p.batch || ''
    });
    setSelectedProject(p);
    setIsEditing(true);
    setView('form');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const data = new FormData();
    
    Object.keys(formData).forEach(key => {
      if (key === 'members') data.append('members', JSON.stringify(formData.members));
      else data.append(key, formData[key]);
    });

    if (files.initialImage) data.append('initialImage', files.initialImage);
    if (files.finalImage) data.append('finalImage', files.finalImage);
    if (files.report) data.append('report', files.report);

    try {
      if (isEditing && selectedProject) {
        await axios.put(`/api/projects/update/${selectedProject._id}`, data);
      } else {
        await axios.post('/api/projects/submit', data);
      }
      
      await fetchMyProjects();
      setView('list');
      resetForm();
    } catch (err) {
      console.error('Submission Error:', err);
      alert(err.response?.data?.message || 'Submission Protocol Error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex-center py-40 h-screen"><div className="loader-ring" /></div>;

  return (
    <div className="main-wrapper">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: PROJECT REGISTRY LIST */}
        {view === 'list' && (
          <motion.div 
            key="list"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          >
            <div className="header-flex">
              <div>
                <h1 className="section-title" style={{ fontSize: '1.75rem' }}>My Submissions</h1>
                <p className="sub-title-registry">Personal Project History</p>
              </div>
              <button 
                onClick={startNewSubmission} 
                className="btn-portal" 
                style={{ minWidth: '220px', justifyContent: 'center' }}
              >
                <Plus size={14} /> NEW PROJECT SUBMISSION
              </button>
            </div>

            <div className="registry-pane" style={{ marginTop: '2rem' }}>
              <div className="registry-header" style={{ background: '#f8fafc' }}>
                <h3 style={{ fontSize: '11px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Project Directory</h3>
              </div>
              
              <table className="official-table">
                <thead>
                  <tr>
                    <th>Project Details</th>
                    <th className="hide-tablet">Team Members</th>
                    <th className="hidden-mobile">Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.length > 0 ? projects.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '24px', height: '24px', background: '#f8fafc', borderRadius: '4px', fontSize: '9px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #e2e8f0' }}>{p.teamLead?.charAt(0)}</div>
                            <span style={{ fontWeight: '700', color: '#0f172a' }}>{p.teamLead}</span>
                          </div>
                          <span style={{ fontSize: '9px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>ID: {p.projectNumber || '1'} | {p.registrationNumber} | BATCH: {p.batch}</span>
                        </div>
                      </td>
                      <td className="hide-tablet" style={{ color: '#64748b', fontSize: '11px' }}>
                        {p.members?.map(m => m.name).join(', ')}
                      </td>
                      <td className="hidden-mobile" style={{ color: '#94a3b8', fontSize: '11px' }}>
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
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => { setSelectedProject(p); setView('details'); }}
                          className="link-text"
                          style={{ fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', width: '100%' }}
                        >
                          View Review <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={{ padding: '6rem 0', textAlign: 'center' }}>
                        <div style={{ opacity: 0.2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <Inbox size={60} strokeWidth={1} />
                          <p style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', marginTop: '1rem' }}>NO PROJECTS SUBMITTED YET</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* VIEW 2: SUBMISSION FORM */}
        {view === 'form' && (
          <motion.div 
            key="form"
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
            className="evidence-card"
            style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem' }}
          >
             <div className="dossier-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <div className="stat-icon-box">
                      <Plus size={20} style={{ color: '#94a3b8' }} />
                   </div>
                   <div>
                      <h3 className="section-title" style={{ fontSize: '1.25rem' }}>{isEditing ? 'Update Project Details' : 'New Project Submission'}</h3>
                      <p className="sub-title-registry" style={{ opacity: 0.5 }}>submission protocol</p>
                   </div>
                </div>
                <button 
                  onClick={() => setView('list')} 
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: 'var(--brand-primary)', 
                    fontSize: '11px', 
                    fontWeight: '800', 
                    cursor: 'pointer',
                    letterSpacing: '0.05em'
                  }}
                >
                  CANCEL
                </button>
             </div>
             
              <form onSubmit={handleSubmit}>
                <div className="grid-2">
                   <div className="form-group">
                      <label className="official-label">Team Lead Name</label>
                      <input type="text" name="teamLead" className="form-input" value={formData.teamLead} onChange={handleInputChange} required autoComplete="off" />
                   </div>
                    <div className="form-group">
                       <label className="official-label">Registration Number</label>
                       <input type="text" name="registrationNumber" className="form-input" value={formData.registrationNumber} onChange={handleInputChange} required autoComplete="off" />
                    </div>
                    <div className="form-group">
                       <label className="official-label">Batch / Year (e.g., 2024-28)</label>
                       <input type="text" name="batch" className="form-input" placeholder="e.g. 2024-28" value={formData.batch} onChange={handleInputChange} required autoComplete="off" />
                    </div>
                 </div>

                <div className="form-group">
                   <label className="official-label">Team Members Count (Excluding Lead)</label>
                   <select className="form-input" name="memberCount" value={formData.memberCount} onChange={handleMemberCountChange}>
                     {[2, 3, 4, 5, 6].map(num => <option key={num} value={num}>{num} Members</option>)}
                   </select>
                </div>

                <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  {formData.members.map((member, index) => (
                    <div key={index} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                       <div className="grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                             <label className="official-label">Member {index + 2} Name</label>
                             <input type="text" className="form-input" placeholder="Name..." value={member.name} onChange={(e) => handleMemberChange(index, 'name', e.target.value)} required autoComplete="off" />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                             <label className="official-label">Reg No</label>
                             <input type="text" className="form-input" placeholder="ID..." value={member.registrationNumber} onChange={(e) => handleMemberChange(index, 'registrationNumber', e.target.value)} required autoComplete="off" />
                          </div>
                       </div>
                       <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="official-label">Official Email</label>
                          <input type="email" className="form-input" placeholder="mail@gmail.com" value={member.email} onChange={(e) => handleMemberChange(index, 'email', e.target.value)} required autoComplete="off" />
                       </div>
                    </div>
                  ))}
                </div>

                <div className="grid-2">
                   <div className="form-group">
                      <label className="official-label">GitHub Link</label>
                      <input type="url" name="githubLink" className="form-input" value={formData.githubLink} onChange={handleInputChange} required />
                   </div>
                   <div className="form-group">
                      <label className="official-label">Deployment Link</label>
                      <input type="url" name="deploymentLink" className="form-input" value={formData.deploymentLink} onChange={handleInputChange} required />
                   </div>
                </div>

                <div className="form-group">
                   <label className="official-label">Project Report</label>
                   <input type="file" name="report" className="form-input" accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={handleFileChange} required={!isEditing} />
                </div>

                <div className="grid-2">
                   <div className="form-group">
                      <label className="official-label">Starting Look</label>
                      <input type="file" name="initialImage" className="form-input" accept="image/*" onChange={handleFileChange} required={!isEditing} />
                   </div>
                   <div className="form-group">
                      <label className="official-label">Final Outcome</label>
                      <input type="file" name="finalImage" className="form-input" accept="image/*" onChange={handleFileChange} required={!isEditing} />
                   </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #f8fafc' }}>
                   <button type="submit" className="btn-portal" style={{ flex: 1, justifyContent: 'center' }} disabled={isSubmitting}>
                      {isSubmitting ? 'UPLOADING...' : (isEditing ? 'UPDATE SUBMISSION' : 'SUBMIT PROJECT')}
                   </button>
                </div>
              </form>
          </motion.div>
        )}

        {/* VIEW 3: PROJECT DETAILS & REVIEW */}
        {view === 'details' && selectedProject && (
          <motion.div 
            key="details"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          >
            <div className="header-flex" style={{ marginBottom: '2rem', alignItems: 'center' }}>
              <button 
                onClick={() => setView('list')} 
                style={{ 
                  width: '38px', 
                  height: '38px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: 'white', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '10px', 
                  cursor: 'pointer',
                  color: '#475569',
                  boxShadow: 'var(--shadow-sm)'
                }}
                title="Back to Directory"
              >
                <ChevronLeft size={20} />
              </button>
              {selectedProject.status !== 'Approved' && (
                <button onClick={() => editProject(selectedProject)} className="btn-portal btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '10px' }}>
                  <Edit3 size={12} /> EDIT SUBMISSION
                </button>
              )}
            </div>

            <div className="dossier-grid">
               <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                  <div className="dossier-card">
                     <div className="dossier-header" style={{ marginBottom: '2.5rem' }}>
                        <h3 className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                           <FileText size={22} style={{ color: '#94a3b8' }} />
                           Project Info
                        </h3>
                        <span className="dossier-id-box">Project ID: {selectedProject.projectNumber || 1}</span>
                     </div>

                     <div className="grid-2" style={{ marginBottom: '3rem' }}>
                        <div>
                           <p className="official-label">Team Lead</p>
                           <p className="official-value" style={{ fontSize: '1.5rem' }}>{selectedProject.teamLead}</p>
                           <p style={{ fontSize: '12px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>REG NO: {selectedProject.registrationNumber} | BATCH: {selectedProject.batch}</p>
                        </div>
                        <div>
                           <p className="official-label">Team Members</p>
                           <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                               {selectedProject.members?.map((m, i) => (
                                  <span key={i} className="status-badge" style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontSize: '9px', padding: '0.5rem 1rem', fontWeight: '800', display: 'flex', flexDirection: 'column' }}>
                                     <span style={{ color: '#0f172a' }}>{m.name?.toUpperCase()}</span>
                                     <span style={{ fontSize: '7px', opacity: 0.6 }}>{m.registrationNumber}</span>
                                  </span>
                               ))}
                           </div>
                        </div>
                     </div>

                     <div style={{ paddingBottom: '2rem', borderBottom: '1px solid #f8fafc', marginBottom: '2.5rem' }}>
                        <p className="official-label">Verification Links</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem' }}>
                           <a href={selectedProject.githubLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><Github size={14} /></div>
                              Source Registry
                           </a>
                           {selectedProject.deploymentLink && (
                             <a href={selectedProject.deploymentLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><ShieldCheck size={14} /></div>
                                Live Deployment
                             </a>
                           )}
                           <a href={getFileUrl(selectedProject.reportData || selectedProject.reportUrl)} download target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><FileText size={14} /></div>
                              Project Report
                           </a>
                        </div>
                     </div>

                     <div className="grid-2">
                        <div className="artifact-box">
                           <img src={getFileUrl(selectedProject.initialImageData || selectedProject.initialImageUrl)} alt="Baseline" />
                           <div className="artifact-label">Starting Look</div>
                        </div>
                        <div className="artifact-box">
                           <img src={getFileUrl(selectedProject.finalImageData || selectedProject.finalImageUrl)} alt="Result" />
                           <div className="artifact-label" style={{ background: '#e11d48' }}>Final Outcome</div>
                        </div>
                     </div>
                  </div>
               </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  <div className="log-panel">
                     <p className="official-label" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Verification Log</p>
                     <h3 className="log-title">
                        {selectedProject.status === 'Approved' ? <ShieldCheck size={32} style={{ color: '#34d399' }} /> : <Clock size={32} style={{ color: '#fbbf24' }} />}
                        {selectedProject.status === 'Approved' ? 'Validated' : selectedProject.status}
                     </h3>
                     
                     <div className="merit-registry">
                        <div className="feedback-box">
                          {selectedProject.feedback || "Submission is under review. You will be notified once complete."}
                        </div>

                        {selectedProject.status === 'Approved' && selectedProject.marks?.length > 0 && (
                          <div style={{ marginTop: '2.5rem', paddingTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                             <p className="official-label" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>Marks Awarded</p>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {selectedProject.marks.map((m, idx) => (
                                   <div key={idx} className="merit-row">
                                      <div className="merit-info">
                                         <span className="merit-name">{m.studentName}</span>
                                         <span className="merit-score">{m.marks} / 10 Marks</span>
                                      </div>
                                      <div className="progress-track">
                                         <motion.div initial={{ width: 0 }} animate={{ width: `${m.marks * 10}%` }} transition={{ duration: 1.5 }} className="progress-fill" />
                                      </div>
                                   </div>
                                ))}
                             </div>
                          </div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSubmitting && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white' }}
          >
            <div className="loader-ring" style={{ width: '64px', height: '64px', borderTopColor: '#e11d48' }}></div>
            <p style={{ marginTop: '1.5rem', fontWeight: '900', letterSpacing: '0.2em', fontSize: '12px' }}>PROCESSING SECURE UPLOAD...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentDashboard;
