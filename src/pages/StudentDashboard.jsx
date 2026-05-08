import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext, getFileUrl } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Edit3, Github, FileText, Image as ImageIcon, Plus, 
  CheckCircle, Clock, AlertCircle, Sparkles,
  ArrowUpRight, ShieldCheck, ClipboardList
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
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
    fetchMyProject();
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

  const fetchMyProject = async () => {
    try {
      const res = await axios.get('/api/projects/my');
      setProject(res.data);
      if (res.data) {
        setFormData({
          teamLead: res.data.teamLead,
          registrationNumber: res.data.registrationNumber || '',
          memberCount: res.data.members?.length || 2,
          members: res.data.members?.length ? res.data.members.map(m => ({
            name: m.name || '',
            registrationNumber: m.registrationNumber || '',
            email: m.email || ''
          })) : [
            { name: '', registrationNumber: '', email: '' },
            { name: '', registrationNumber: '', email: '' }
          ],
          githubLink: res.data.githubLink,
          deploymentLink: res.data.deploymentLink || '',
          deadline: res.data.deadline ? new Date(res.data.deadline).toISOString().split('T')[0] : '',
          batch: res.data.batch || ''
        });
      }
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

    // Define Perfect Sizes
    const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
    const MAX_REPORT_SIZE = 8 * 1024 * 1024; // 8MB

    if (e.target.name === 'report') {
      if (file.size > MAX_REPORT_SIZE) {
        alert('File Too Large: Reports must be under 8MB for stable database storage.');
        e.target.value = ''; // Reset input
        return;
      }
    } else if (file.size > MAX_IMAGE_SIZE) {
      alert('Image Too Large: Please use a compressed image or screenshot under 2MB.');
      e.target.value = ''; // Reset input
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const data = new FormData();
    
    // Append text fields
    Object.keys(formData).forEach(key => {
      if (key === 'members') data.append('members', JSON.stringify(formData.members));
      else data.append(key, formData[key]);
    });

    // Append file fields
    if (files.initialImage) data.append('initialImage', files.initialImage);
    if (files.finalImage) data.append('finalImage', files.finalImage);
    if (files.report) data.append('report', files.report);

    try {
      if (project) await axios.put(`/api/projects/update/${project._id}`, data);
      else await axios.post('/api/projects/submit', data);
      
      fetchMyProject();
      setIsEditing(false);
      setFiles({ initialImage: null, finalImage: null, report: null });
    } catch (err) {
      console.error('Submission Error:', err);
      if (err.code === 'ECONNABORTED') {
        alert('Upload Timeout: Your files are too large or your connection is slow. Please try reducing image sizes or use a faster network.');
      } else if (err.code === 'ERR_NETWORK') {
        alert('Network Error: The server could not be reached. If you are uploading large files (>5MB), the system may be rejecting them. Try smaller files.');
      } else {
        alert(err.response?.data?.message || 'Submission Protocol Error: Please check your network or reduce file sizes.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex-center py-40 h-screen"><div className="loader-ring" /></div>;

  return (
    <div className="main-wrapper">
      <AnimatePresence mode="wait">
        {!project || isEditing ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className="evidence-card"
            style={{ maxWidth: '600px', margin: '0 auto', boxShadow: 'var(--shadow-lg)', padding: '3rem' }}
          >
             <div className="dossier-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <div className="stat-icon-box">
                      <Plus size={20} style={{ color: '#94a3b8' }} />
                   </div>
                   <div>
                      <h3 className="section-title" style={{ fontSize: '1.25rem' }}>{project ? 'Update your project details' : 'Enter new project details'}</h3>
                      <p className="sub-title-registry" style={{ opacity: 0.5 }}>project submission</p>
                   </div>
                </div>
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
                       <label className="official-label">Batch / Year</label>
                       <select name="batch" className="form-input" value={formData.batch} onChange={handleInputChange} required>
                          <option value="" disabled>Choose Batch...</option>
                          {availableBatches.map(b => (
                             <option key={b} value={b}>Batch {b}</option>
                          ))}
                       </select>
                    </div>
                 </div>

                <div className="form-group">
                   <label className="official-label">Team Members Count (Excluding Lead)</label>
                   <select 
                     className="form-input" 
                     name="memberCount" 
                     value={formData.memberCount} 
                     onChange={handleMemberCountChange}
                   >
                     {[2, 3, 4, 5, 6].map(num => (
                       <option key={num} value={num}>{num} Members</option>
                     ))}
                   </select>
                </div>

                <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  {formData.members.map((member, index) => (
                    <div key={index} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                       <div className="grid-2" style={{ gap: '1rem', marginBottom: '1rem' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                             <label className="official-label">{index + 2}{index === 0 ? 'nd' : index === 1 ? 'rd' : 'th'} Member Name</label>
                             <input type="text" className="form-input" placeholder="Enter name..." value={member.name} onChange={(e) => handleMemberChange(index, 'name', e.target.value)} required autoComplete="off" />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                             <label className="official-label">{index + 2}{index === 0 ? 'nd' : index === 1 ? 'rd' : 'th'} Registration No</label>
                             <input type="text" className="form-input" placeholder="Enter ID..." value={member.registrationNumber} onChange={(e) => handleMemberChange(index, 'registrationNumber', e.target.value)} required autoComplete="off" />
                          </div>
                       </div>
                       <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="official-label">{index + 2}{index === 0 ? 'nd' : index === 1 ? 'rd' : 'th'} Official Email</label>
                          <input type="email" className="form-input" placeholder="mail@gmail.com" value={member.email} onChange={(e) => handleMemberChange(index, 'email', e.target.value)} required autoComplete="off" />
                       </div>
                    </div>
                  ))}
                </div>

                <div className="grid-2">
                   <div className="form-group">
                      <label className="official-label">GitHub Repository Link</label>
                      <input type="url" name="githubLink" className="form-input" placeholder="https://github.com/..." value={formData.githubLink} onChange={handleInputChange} required />
                   </div>
                   <div className="form-group">
                      <label className="official-label">Deployment / Hosting Link</label>
                      <input type="url" name="deploymentLink" className="form-input" placeholder="https://..." value={formData.deploymentLink} onChange={handleInputChange} required />
                   </div>
                </div>

                <div className="form-group">
                   <label className="official-label">Project Report Summary (PDF/DOC/PPTX)</label>
                   <input 
                     type="file" 
                     name="report" 
                     className="form-input" 
                     accept=".pdf,.doc,.docx,.ppt,.pptx"
                     onChange={handleFileChange} 
                     required={!project}
                   />
                   <p style={{ fontSize: '9px', color: '#94a3b8', marginTop: '0.4rem', textTransform: 'uppercase' }}>Allowed: PDF, DOCX, PPTX UNDER 8MB</p>
                </div>

                <div className="grid-2">
                   <div className="form-group">
                      <label className="official-label">Starting Look of Website</label>
                      <input 
                        type="file" 
                        name="initialImage" 
                        className="form-input" 
                        accept="image/*"
                        onChange={handleFileChange} 
                        required={!project}
                      />
                      <p style={{ fontSize: '8px', color: '#94a3b8', marginTop: '0.3rem', textTransform: 'uppercase' }}>MAX IMAGE SIZE: 2MB</p>
                   </div>
                   <div className="form-group">
                      <label className="official-label">Final Outcome of Application</label>
                      <input 
                        type="file" 
                        name="finalImage" 
                        className="form-input" 
                        accept="image/*"
                        onChange={handleFileChange} 
                        required={!project}
                      />
                      <p style={{ fontSize: '8px', color: '#94a3b8', marginTop: '0.3rem', textTransform: 'uppercase' }}>MAX IMAGE SIZE: 2MB</p>
                   </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid #f8fafc' }}>
                   <button type="submit" className="btn-portal" style={{ flex: 1, letterSpacing: '0.15em', fontWeight: '900', justifyContent: 'center' }} disabled={isSubmitting}>
                      {isSubmitting ? 'SECURELY UPLOADING...' : 'SUBMIT YOUR PROJECT DETAILS'}
                   </button>
                   {isEditing && (
                     <button type="button" onClick={() => setIsEditing(false)} className="btn-portal btn-secondary" style={{ width: 'auto' }}>
                        Dismiss
                     </button>
                   )}
                </div>
              </form>
          </motion.div>
        ) : (
          <div className="dossier-grid">
             <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                <div className="dossier-card">
                   <div className="dossier-header" style={{ marginBottom: '2.5rem' }}>
                      <h3 className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                         <FileText size={22} style={{ color: '#94a3b8' }} />
                         Project Info
                      </h3>
                      <span className="dossier-id-box" style={{ fontSize: '10px' }}>Project ID: {project.projectNumber || 1}</span>
                   </div>

                   <div className="grid-2" style={{ marginBottom: '3rem' }}>
                      <div>
                         <p className="official-label">Team Lead</p>
                         <p className="official-value" style={{ fontSize: '1.5rem' }}>{project.teamLead}</p>
                         <p style={{ fontSize: '12px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>REG NO: {project.registrationNumber} | BATCH: {project.batch}</p>
                      </div>
                      <div>
                         <p className="official-label">Team Members</p>
                         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                             {project.members.map((m, i) => (
                                <span key={i} className="status-badge" style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontSize: '9px', padding: '0.5rem 1rem', fontWeight: '800', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                   <span style={{ color: '#0f172a' }}>{m.name?.toUpperCase()}</span>
                                   <span style={{ fontSize: '7px', opacity: 0.6 }}>{m.registrationNumber} | {m.email}</span>
                                </span>
                             ))}
                         </div>
                      </div>
                   </div>

                   <div style={{ paddingBottom: '2rem', borderBottom: '1px solid #f8fafc', marginBottom: '2.5rem' }}>
                      <p className="official-label">Verification Links</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem' }}>
                         <a href={project.githubLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><Github size={14} /></div>
                            Source Registry
                         </a>
                         {project.deploymentLink && (
                           <a href={project.deploymentLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><ShieldCheck size={14} /></div>
                              Live Deployment
                           </a>
                         )}
                         <a href={getFileUrl(project.reportData || project.reportUrl)} download={project.reportUrl} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><FileText size={14} /></div>
                            Project Report
                         </a>
                      </div>
                   </div>

                   <div className="grid-2">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                         <div className="artifact-box">
                            <img src={getFileUrl(project.initialImageData || project.initialImageUrl)} alt="Baseline" />
                            <div className="artifact-label">Starting Look</div>
                         </div>
                         <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>Uploaded Image A</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                         <div className="artifact-box">
                            <img src={getFileUrl(project.finalImageData || project.finalImageUrl)} alt="Result" />
                            <div className="artifact-label" style={{ background: '#e11d48' }}>Final Outcome</div>
                         </div>
                         <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase' }}>Uploaded Image B</p>
                      </div>
                   </div>
                </div>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div className="log-panel">
                   <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
                      <Activity size={120} />
                   </div>
                   
                   <p className="official-label" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', fontStyle: 'italic' }}>Verification Log</p>
                   <h3 className="log-title">
                      {project.status === 'Approved' ? <ShieldCheck size={32} style={{ color: '#34d399' }} /> : <Clock size={32} style={{ color: '#fbbf24' }} />}
                      {project.status === 'Approved' ? 'Validated' : project.status}
                   </h3>
                   
                   <div className="merit-registry">
                      <div className="feedback-box">
                        {project.feedback || (project.status === 'Approved' ? "Review completed check below your results" : "Submission is under review takes time you will notified once completed")}
                      </div>

                      {project.status === 'Approved' && project.marks?.length > 0 && (
                        <div style={{ marginTop: '2.5rem', paddingTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                           <p className="official-label" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>Marks Awarded</p>
                           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                              {project.marks.map((m, idx) => (
                                 <div key={idx} className="merit-row">
                                    <div className="merit-info">
                                       <span className="merit-name">{m.studentName}</span>
                                       <span className="merit-score">{m.marks} / 10 Marks</span>
                                    </div>
                                    <div className="progress-track">
                                       <motion.div initial={{ width: 0 }} animate={{ width: `${m.marks * 10}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className="progress-fill" />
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
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSubmitting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <div className="loader-ring" style={{ width: '64px', height: '64px', border: '4px solid rgba(255,255,255,0.1)', borderTopColor: '#e11d48' }}></div>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ marginTop: '1.5rem', fontWeight: '900', letterSpacing: '0.2em', fontSize: '12px', textTransform: 'uppercase' }}
            >
              Uploading Your Project Details...
            </motion.p>
            <p style={{ marginTop: '0.5rem', fontSize: '10px', opacity: 0.5, fontStyle: 'italic' }}>Please do not refresh the page during Uploading</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Activity = ({ className, size }) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>;

export default StudentDashboard;
