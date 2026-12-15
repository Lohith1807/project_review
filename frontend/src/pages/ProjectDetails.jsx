import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft, Github, FileText, CheckCircle,
  Star, ShieldCheck, Terminal, Target,
  ArrowUpRight, Activity, FileDown, Edit3
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useDialog from '../hooks/useDialog';
import { ArtifactImage, ProjectReviewSkeleton } from '../components/Skeleton';
import ImageLightbox from '../components/ImageLightbox';
import { getFileUrl } from '../services/apiClient';
import projectService from '../services/projectService';
import { formatDateGB, formatTime12h, getProjectSections, getReviewFeedbackDisplay, getStatusBadgeClass } from '../utils/formatters';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showAlert } = useDialog();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isEditingReview, setIsEditingReview] = useState(searchParams.get('edit') === '1');

  const [feedback, setFeedback] = useState('');
  const [marks, setMarks] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (searchParams.get('edit') === '1') {
      setIsEditingReview(true);
    }
  }, [searchParams]);

  const fetchProject = useCallback(async () => {
    try {
      const data = await projectService.getProjectById(id);
      setProject(data);
      setFeedback(data.feedback || '');
    } catch {
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  useEffect(() => {
    if (project) {
      if (!project.marks || project.marks.length === 0) {
        const seed = [
          { studentName: project.teamLead, marks: 0 },
          ...project.members.map((m) => ({ studentName: m.name, marks: 0 }))
        ];
        setMarks(seed);
      } else {
        const leadExists = project.marks.find((m) => m.studentName === project.teamLead);
        if (!leadExists) {
          setMarks([{ studentName: project.teamLead, marks: 0 }, ...project.marks]);
        } else {
          setMarks(project.marks);
        }
      }
    }
  }, [project]);

  const handleMarkChange = (name, val) => {
    setMarks((prev) =>
      prev.map((m) => (m.studentName === name ? { ...m, marks: Number(val) } : m))
    );
  };

  const handleEvaluate = async (newStatus) => {
    setIsSaving(true);
    try {
      await projectService.evaluateProject(id, { feedback, status: newStatus, marks });
      setIsEditingReview(false);
      if (searchParams.has('edit')) {
        setSearchParams({}, { replace: true });
      }
      fetchProject();
    } catch {
      await showAlert({
        title: 'Evaluation Failed',
        message: 'Failed to save review. Please try again.',
        variant: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await projectService.exportProjectExcel(id, project.projectNumber || 1);
    } catch (err) {
      console.error('Export Error:', err);
      await showAlert({
        title: 'Export Failed',
        message: err.message ? `Export failed: ${err.message}` : 'Failed to generate Excel report. Please check server connection.',
        variant: 'error'
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) return <ProjectReviewSkeleton />;

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="main-wrapper" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
      <div className="header-flex header-border project-details-header">
        <div className="project-details-title-group" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link to="/dashboard" className="btn-portal btn-secondary project-back-btn" style={{ width: '40px', height: '40px', padding: 0, justifyContent: 'center' }}>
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
        <div className="project-details-actions" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {(isTeacher || project.status === 'Approved') && (
            <button
              onClick={handleExportExcel}
              disabled={isExporting}
              className="btn-portal btn-secondary"
              style={{ padding: '0.5rem 1rem', fontSize: '10px', height: 'fit-content', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '0.1em' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileDown size={14} />
                <span>{isExporting ? 'Exporting...' : 'Export Report'}</span>
              </div>
            </button>
          )}
          <span className={`status-badge ${getStatusBadgeClass(project.status)}`} style={{ padding: '0.5rem 1.5rem', height: 'fit-content' }}>
            {project.status === 'Approved' ? 'Review Finalized' : project.status}
          </span>
        </div>
      </div>

      <div className="dossier-grid">
        <div className="col-main" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', minWidth: 0 }}>
          <div className="dossier-card">
            <div className="dossier-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
              <h3 className="section-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Terminal size={22} style={{ color: '#94a3b8' }} />
                Project Info
              </h3>
              <span className="dossier-id-box">Team ID: {project.projectNumber || 1}</span>
            </div>

            <div className="inner-detail-card" style={{ marginBottom: '1.5rem' }}>
              <p className="official-label" style={{ marginBottom: '0.25rem' }}>Submitted Date and Time</p>
              <p style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-title)' }}>
                {formatDateGB(project.submittedAt)} | {formatTime12h(project.submittedAt)}
              </p>
            </div>

            <div className="grid-2" style={{ marginBottom: '2rem' }}>
              <div className="inner-detail-card">
                <p className="official-label">Team Lead</p>
                <p className="official-value" style={{ fontSize: '1.35rem', borderBottom: 'none', paddingBottom: 0 }}>
                  {project.teamLead} <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '700', marginLeft: '0.35rem' }}>(Lead)</span>
                </p>
                <div className="project-meta-row">
                  <span>REG NO: {project.registrationNumber}</span>
                  {project.batch && <span>BATCH: {project.batch}</span>}
                  {project.department && <span>DEPT: {project.department}</span>}
                  {getProjectSections(project).length > 0 && <span>SEC: {getProjectSections(project).join(', ')}</span>}
                </div>
              </div>

              <div className="inner-detail-card">
                <p className="official-label">Team Members</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {project.members?.length > 0 ? project.members.map((m, i) => (
                    <div
                      key={i}
                      className="status-badge"
                      style={{
                        background: 'var(--bg-card)',
                        color: 'var(--text-body)',
                        border: '1px solid var(--border-dark)',
                        fontSize: '9px',
                        padding: '0.55rem 0.85rem',
                        fontWeight: '800',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.15rem',
                        maxWidth: '100%'
                      }}
                    >
                      <span style={{ color: 'var(--text-title)', wordBreak: 'break-word' }}>{m.name?.toUpperCase()}</span>
                      <span style={{ fontSize: '8px', color: '#e11d48', fontWeight: '900' }}>{m.registrationNumber}</span>
                    </div>
                  )) : (
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
                      Solo Project (Lead Only)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="inner-detail-card" style={{ marginBottom: '2rem' }}>
              <p className="official-label">Verification Links</p>
              <div className="verification-links-container">
                <a href={project.githubLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="stat-icon-box" style={{ width: '32px', height: '32px', flexShrink: 0 }}><Github size={14} /></div>
                  <span>GitHub Repository</span> <ArrowUpRight size={14} />
                </a>
                {project.deploymentLink && (
                  <a href={project.deploymentLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="stat-icon-box" style={{ width: '32px', height: '32px', flexShrink: 0 }}><ShieldCheck size={14} /></div>
                    <span>Live Deployment</span> <ArrowUpRight size={14} />
                  </a>
                )}
                <a href={getFileUrl(project.reportData || project.reportUrl)} download={project.reportUrl} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="stat-icon-box" style={{ width: '32px', height: '32px', flexShrink: 0 }}><FileText size={14} /></div>
                  <span>Project Report</span> <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <div>
              <p className="official-label">Images Uploaded</p>
              <div className="grid-2" style={{ marginTop: '0.75rem' }}>
                <div
                  className="artifact-box artifact-box-clickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewImage({ src: getFileUrl(project.initialImageData || project.initialImageUrl), title: 'Output 1' })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewImage({ src: getFileUrl(project.initialImageData || project.initialImageUrl), title: 'Output 1' });
                    }
                  }}
                >
                  <ArtifactImage src={getFileUrl(project.initialImageData || project.initialImageUrl)} alt="Output 1" />
                  <div className="artifact-label" style={{ background: 'rgba(255,255,255,0.9)', color: '#1e293b' }}>Output 1</div>
                </div>
                <div
                  className="artifact-box artifact-box-clickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreviewImage({ src: getFileUrl(project.finalImageData || project.finalImageUrl), title: 'Output 2' })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewImage({ src: getFileUrl(project.finalImageData || project.finalImageUrl), title: 'Output 2' });
                    }
                  }}
                >
                  <ArtifactImage src={getFileUrl(project.finalImageData || project.finalImageUrl)} alt="Output 2" />
                  <div className="artifact-label" style={{ background: 'rgba(220, 38, 38, 0.9)', color: 'white' }}>Output 2</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-side" style={{ minWidth: 0 }}>
          <div style={{ position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {isTeacher && (project.status !== 'Approved' || isEditingReview) ? (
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
                    <button onClick={() => handleEvaluate('Needs Improvement')} className="btn-portal btn-review-outline" style={{ minHeight: '3rem', justifyContent: 'center', fontWeight: '800' }} disabled={isSaving}>
                      Need to improve
                    </button>
                    {project.status === 'Approved' && isEditingReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingReview(false);
                          if (searchParams.has('edit')) setSearchParams({}, { replace: true });
                        }}
                        className="btn-portal btn-secondary"
                        style={{ minHeight: '2.75rem', justifyContent: 'center', fontSize: '10px' }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="review-engine" style={{ border: '1px solid var(--border-dark)', borderTop: '3px solid var(--brand-primary)' }}>
                <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
                  <div>
                    <p className="official-label" style={{ marginBottom: '1rem' }}>Review</p>
                    <div className="feedback-box" style={{ minHeight: '110px' }}>
                      {getReviewFeedbackDisplay(project)}
                    </div>
                  </div>

                  {project.marks?.length > 0 && (
                    <div>
                      <p className="official-label" style={{ marginBottom: '1.25rem' }}>Marks Awarded</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {project.marks.map((m, idx) => (
                          <div key={idx} className="merit-row">
                            <div className="merit-info">
                              <span className="merit-name">{m.studentName}</span>
                              <span className="merit-score">{m.marks} / 10 Marks</span>
                            </div>
                            <div className="progress-track">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${m.marks * 10}%` }} transition={{ duration: 1.5, ease: 'easeOut' }} className="progress-fill" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {project.status === 'Approved' && (
                    <div className="status-badge" style={{ marginTop: 'auto', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1.5rem', textAlign: 'center', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', width: '100%', borderRadius: '0.75rem' }}>
                      <CheckCircle size={28} />
                      <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.18rem', width: '100%' }}>FINALIZED REVIEW OF PROJECT</span>
                    </div>
                  )}

                  {isTeacher && project.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => setIsEditingReview(true)}
                      className="btn-portal btn-secondary btn-full"
                      style={{ justifyContent: 'center', fontSize: '10px', width: '100%' }}
                    >
                      <Edit3 size={13} /> Edit Review
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
};

export default ProjectDetails;
