import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext, getFileUrl } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, Github, FileText, CheckCircle, AlertCircle, 
  Star, ShieldCheck, Info,
  Terminal, Target, ArrowUpRight, Activity, ClipboardList,
  FileDown
} from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [feedback, setFeedback] = useState('');
  const [marks, setMarks] = useState([]);

  useEffect(() => {
    fetchProject();
  }, [id]);

  useEffect(() => {
     if (project) {
        if (!project.marks || project.marks.length === 0) {
           // Fresh seeding: Lead + Members
           const seed = [
              { studentName: project.teamLead, marks: 0 },
              ...project.members.map(m => ({ studentName: m.name, marks: 0 }))
           ];
           setMarks(seed);
        } else {
           // Ensure Lead is in already-saved marks (for legacy projects)
           const leadExists = project.marks.find(m => m.studentName === project.teamLead);
           if (!leadExists) {
              setMarks([{ studentName: project.teamLead, marks: 0 }, ...project.marks]);
           } else {
              setMarks(project.marks);
           }
        }
     }
   }, [project]);

  const fetchProject = async () => {
    try {
      const res = await axios.get(`/api/projects/${id}`);
      setProject(res.data);
      setFeedback(res.data.feedback || '');
    } catch (err) {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (name, val) => {
    const updated = marks.map(m => 
      m.studentName === name ? { ...m, marks: Number(val) } : m
    );
    setMarks(updated);
  };

  const handleEvaluate = async (newStatus) => {
    setIsSaving(true);
    try {
      await axios.put(`/api/projects/evaluate/${id}`, { feedback, status: newStatus, marks });
      fetchProject();
    } catch (err) {
      alert('Decision Engine Protocol Failure');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      const response = await axios.get(`/api/projects/export-excel/${id}`, {
        responseType: 'blob'
      });

      // If the response is success but the blob is small, it might be an error encoded as a blob
      if (response.data.size < 150) {
        try {
          const text = await response.data.text();
          const errorMsg = JSON.parse(text);
          if (errorMsg.message) {
            alert(`Export failed: ${errorMsg.message}`);
            return;
          }
        } catch (e) {}
      }

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19).replace('T', '_');
      link.setAttribute('download', `Project_Review_PROJ-${project.projectNumber || 1}_${timestamp}.xlsx`);
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export Error:', err);
      alert('Failed to generate Excel report. Please check server connection.');
    }
  };

  if (loading) return <div className="flex-center py-40 h-screen"><div className="loader-ring" /></div>;

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="main-wrapper" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
      <div className="header-flex header-border">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
           <Link to="/dashboard" className="btn-portal btn-secondary" style={{ width: '40px', height: '40px', padding: 0, justifyContent: 'center' }}>
              <ChevronLeft size={20} />
           </Link>
           <div>
              <h1 className="section-title" style={{ fontSize: '1.875rem' }}>Project Review</h1>
              <p className="sub-title-registry">
                Project ID: <span className="dossier-id-box">{project.projectNumber || 1}</span>
              </p>
              <div className="mobile-only" style={{ marginTop: '0.4rem', fontSize: '10px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                 Review : <span style={{ color: project.status === 'Approved' ? '#059669' : '#e11d48' }}>{project.status === 'Approved' ? 'Validated' : project.status}</span>
              </div>
           </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
           {(isTeacher || project.status === 'Approved') && (
             <button 
                onClick={handleExportExcel} 
                className="btn-portal btn-secondary" 
                style={{ padding: '0.5rem 1rem', fontSize: '10px', height: 'fit-content', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '0.1em' }}
             >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <FileDown size={14} /> 
                   <span>Export Report</span>
                </div>
             </button>
           )}
           <span className={`status-badge ${
             project.status === 'Approved' ? 'status-approved' : 
             project.status === 'Needs Improvement' ? 'status-needs' : 
             'status-pending'
           }`} style={{ padding: '0.5rem 1.5rem', height: 'fit-content' }}>
             {project.status === 'Approved' ? 'Institutional Validation Finalized' : project.status}
           </span>
        </div>
      </div>

      <div className="registry-grid">
        <div className="col-main" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
           <div className="dossier-card">
              <div className="dossier-header">
                 <h3 className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Terminal size={22} style={{ color: '#94a3b8' }} />
                    Team Project Evaluation
                 </h3>
              </div>

              <div className="grid-2" style={{ marginBottom: '3rem' }}>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Global Submission Timestamp */}
                    <div style={{ marginBottom: '-1rem' }}>
                       <p className="official-label">submitted date and time :</p>
                       <p style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-title)' }}>
                          {new Date(project.submittedAt).toLocaleDateString('en-GB')} | {new Date(project.submittedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                       </p>
                    </div>

                    <div>
                       <p className="official-label">Team Representation</p>
                       <p className="official-value" style={{ fontSize: '1.5rem' }}>{project.teamLead} <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '700', marginLeft: '0.5rem' }}>(Lead)</span></p>
                       <p style={{ fontSize: '12px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>REG NO: {project.registrationNumber}</p>
                    </div>
                    <div>
                       <p className="official-label">Team Members</p>
                       <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
                          {project.members.map((m, i) => (
                             <div key={i} className="status-badge" style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontSize: '9px', padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: '800' }}>{m.name?.toUpperCase()}</span>
                                <span style={{ color: '#e11d48', fontWeight: '900', borderLeft: '1px solid #e2e8f0', paddingLeft: '0.75rem' }}>{m.registrationNumber}</span>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
                 
              </div>

              <div style={{ paddingBottom: '2rem', borderBottom: '1px solid #f8fafc', marginBottom: '2.5rem' }}>
                <p className="official-label">Verification Links</p>
                <div className="verification-links-container">
                   <a href={project.githubLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><Github size={14} /></div>
                      Source Registry <ArrowUpRight size={14} />
                   </a>
                   {project.deploymentLink && (
                     <a href={project.deploymentLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><ShieldCheck size={14} /></div>
                        Live Deployment <ArrowUpRight size={14} />
                     </a>
                   )}
                   <a href={getFileUrl(project.reportData || project.reportUrl)} download={project.reportUrl} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><FileText size={14} /></div>
                      Project Report <ArrowUpRight size={14} />
                   </a>
                </div>
              </div>

              <div style={{ paddingTop: '1rem' }}>
                 <p className="official-label">IMAGES UPLOADED:</p>
                 <div className="artifact-grid">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                       <div className="artifact-box">
                          <img src={getFileUrl(project.initialImageData || project.initialImageUrl)} alt="Baseline" />
                          <div className="artifact-label" style={{ background: 'rgba(255,255,255,0.9)', color: '#1e293b' }}>Starting Look</div>
                       </div>
                       <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4em', opacity: 0.4 }}>Artifact Verification Cluster A</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                       <div className="artifact-box">
                          <img src={getFileUrl(project.finalImageData || project.finalImageUrl)} alt="Result" />
                          <div className="artifact-label" style={{ background: 'rgba(220, 38, 38, 0.9)', color: 'white' }}>Final Outcome</div>
                       </div>
                       <p style={{ textAlign: 'center', fontSize: '9px', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4em', opacity: 0.4 }}>Artifact Verification Cluster B</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        <div className="col-side">
           <div style={{ position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {isTeacher && project.status !== 'Approved' ? (
                 <div className="review-engine">
                    <div className="review-icon-bg">
                       <Target size={120} style={{ opacity: 0.05 }} />
                    </div>
                    
                    <div className="review-header">
                       <div className="review-icon-main">
                          <Activity size={24} />
                       </div>
                       <h3 className="section-title" style={{ fontSize: '1.25rem' }}>Team Review</h3>
                    </div>

                    <div style={{ position: 'relative', zIndex: 10 }}>
                       <div className="form-group">
                          <label className="official-label" style={{ opacity: 0.5 }}>FACULTY DECISION</label>
                          <textarea 
                             className="review-commentary"
                             placeholder="describe decision"
                             value={feedback}
                             onChange={(e) => setFeedback(e.target.value)}
                          ></textarea>
                       </div>

                       <div style={{ marginTop: '2.5rem' }}>
                          <p className="official-label font-bold" style={{ display: 'flex', justifyContent: 'space-between' }}>
                             Score Assessment (Out of 10)
                             <Star size={10} style={{ color: '#f59e0b' }} />
                          </p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                             {marks.map((m, idx) => (
                                <div key={idx} className="mark-flex-row">
                                   <span style={{ fontSize: '10px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>{m.studentName}</span>
                                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                      <input type="number" max="10" min="0" className="mark-input" value={m.marks} onChange={(e) => handleMarkChange(m.studentName, e.target.value)} />
                                      <span style={{ fontSize: '12px', fontWeight: '900', color: '#94a3b8' }}>/ 10 Marks</span>
                                   </div>
                                </div>
                             ))}
                          </div>
                       </div>

                        <div className="btn-group-vertical">
                           <button onClick={() => handleEvaluate('Approved')} className="btn-portal" style={{ minHeight: '3.5rem', justifyContent: 'center', fontSize: '12px', letterSpacing: '0.1em' }} disabled={isSaving}>
                              {isSaving ? 'Validating Decision...' : 'COMPLETE REVIEW'}
                           </button>
                           <button onClick={() => handleEvaluate('Needs Improvement')} className="btn-portal btn-review-outline" style={{ minHeight: '3rem', justifyContent: 'center', fontWeight: '800' }}>
                              Need to improve
                           </button>
                        </div>
                    </div>
                 </div>
              ) : (
                 <div className="review-engine" style={{ background: 'linear-gradient(135deg, #e11d48 0%, #9f1239 100%)', color: 'white', border: 'none' }}>
                    <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '2.5rem', height: '100%' }}>
                       <div>
                          <p className="official-label" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>Review</p>
                          <div className="feedback-box" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', minHeight: '120px' }}>
                             {project.feedback || (project.status === 'Approved' ? "Review completed check below your results" : "Submission is under review takes time you will notified once completed")}
                          </div>
                       </div>

                        {project.marks?.length > 0 && (
                          <div>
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

                       {project.status === 'Approved' && (
                          <div className="status-badge" style={{ marginTop: 'auto', background: 'rgba(52, 211, 153, 0.1)', color: '#34d399', border: '1px solid rgba(52, 211, 153, 0.2)', padding: '2rem', textAlign: 'center', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem', width: '100%', borderRadius: '1rem' }}>
                             <CheckCircle size={32} />
                             <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2rem', width: '100%' }}>FINALIZED REVIEW OF PROJECT</span>
                          </div>
                       )}
                    </div>
                 </div>
              )}

           </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
