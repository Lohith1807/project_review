import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit3, Github, FileText, Plus, Clock,
  ArrowUpRight, ShieldCheck, Inbox, ChevronLeft
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useDialog from '../hooks/useDialog';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import { ArtifactImage, DashboardSkeleton, ProjectReviewSkeleton } from '../components/Skeleton';
import ImageLightbox from '../components/ImageLightbox';
import CustomSelect from '../components/CustomSelect';
import Pagination from '../components/Pagination';
import { getFileUrl } from '../services/apiClient';
import projectService from '../services/projectService';
import { buildProjectFormData, prepareSubmissionFiles, validateProjectUploadFile } from '../utils/fileHelpers';
import { formatDateGB, getStatusBadgeClass, DEPARTMENT_ORDER, sortDepartments, deriveSectionFromRegNo, getProjectSections, getReviewFeedbackDisplay } from '../utils/formatters';

const PAGE_SIZE = 20;

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showAlert } = useDialog();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [view, setView] = useState('list');
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [showDeptSuggestions, setShowDeptSuggestions] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true));

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useBodyScrollLock(view === 'form' && isDesktop);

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
    batch: '',
    department: '',
    section: ''
  });

  const [files, setFiles] = useState({
    initialImage: null,
    finalImage: null,
    report: null
  });

  const fetchMyProjects = useCallback(async () => {
    try {
      const list = await projectService.getMyProjects();
      setProjects(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyProjects();
    projectService.getUniqueDepartments()
      .then((depts) => setAvailableDepartments(depts))
      .catch(() => {});
  }, [fetchMyProjects]);

  useEffect(() => {
    if (view !== 'form') return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !showDeptSuggestions) {
        setView('list');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, showDeptSuggestions]);

  const deptPool = sortDepartments(Array.from(new Set([...DEPARTMENT_ORDER, ...availableDepartments])));
  const deptQuery = formData.department.trim().toLowerCase();
  const matchingDepartments = deptPool
    .filter((dept) => !deptQuery || dept.toLowerCase().includes(deptQuery))
    .sort((a, b) => {
      const aStarts = deptQuery ? a.toLowerCase().startsWith(deptQuery) : false;
      const bStarts = deptQuery ? b.toLowerCase().startsWith(deptQuery) : false;
      if (aStarts !== bStarts) return aStarts ? -1 : 1;
      const idxA = DEPARTMENT_ORDER.indexOf(a);
      const idxB = DEPARTMENT_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

  const handleSelectDepartment = (dept) => {
    setFormData((prev) => ({ ...prev, department: dept }));
    setShowDeptSuggestions(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'registrationNumber') {
      setFormData((prev) => ({
        ...prev,
        registrationNumber: value,
        section: deriveSectionFromRegNo(value)
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validationError = validateProjectUploadFile(e.target.name, file);
    if (validationError) {
      e.target.value = '';
      await showAlert({
        title: 'File Too Large',
        message: validationError,
        variant: 'warning'
      });
      return;
    }

    setFiles((prev) => ({ ...prev, [e.target.name]: file }));
  };

  const handleMemberCountChange = (e) => {
    const count = parseInt(e.target.value, 10);
    const newMembers = [...formData.members];
    if (count > newMembers.length) {
      while (newMembers.length < count) newMembers.push({ name: '', registrationNumber: '', email: '' });
    } else {
      newMembers.splice(count);
    }
    setFormData((prev) => ({ ...prev, memberCount: count, members: newMembers }));
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...formData.members];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData((prev) => ({ ...prev, members: newMembers }));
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
      batch: '',
      department: '',
      section: ''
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
      memberCount: Array.isArray(p.members) ? p.members.length : 2,
      members: p.members?.map((m) => ({
        name: m.name || '',
        registrationNumber: m.registrationNumber || '',
        email: m.email || ''
      })) || [],
      githubLink: p.githubLink,
      deploymentLink: p.deploymentLink || '',
      deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
      batch: p.batch || '',
      department: p.department || '',
      section: p.section || deriveSectionFromRegNo(p.registrationNumber)
    });
    setSelectedProject(p);
    setIsEditing(true);
    setView('form');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const preparedFiles = await prepareSubmissionFiles(files);
      const data = buildProjectFormData(formData, preparedFiles);

      if (isEditing && selectedProject) {
        const updated = await projectService.updateProject(selectedProject._id, data);
        setProjects((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      } else {
        const created = await projectService.submitProject(data);
        setProjects((prev) => [created, ...prev]);
      }

      setView('list');
      resetForm();
    } catch (err) {
      console.error('Submission Error:', err);
      await showAlert({
        title: 'Submission Failed',
        message: err.message || 'Failed to submit project. Please try again.',
        variant: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openProjectReview = async (project) => {
    setSelectedProject(project);
    setView('details');
    setDetailsLoading(true);
    try {
      const freshProject = await projectService.getProjectById(project._id);
      setSelectedProject(freshProject);
    } catch {
      // Keep list snapshot if detail refresh fails
    } finally {
      setDetailsLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(projects.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = projects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="main-wrapper">
      <AnimatePresence mode="wait">
        {(view === 'list' || view === 'form') && (
          <motion.div
            key="list"
            className={view === 'form' ? 'student-list-hidden-mobile' : ''}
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
                style={{ minWidth: '180px', justifyContent: 'center' }}
              >
                <Plus size={14} /> Submit Project
              </button>
            </div>

            <div className="registry-pane" style={{ marginTop: '2rem' }}>
              <div className="registry-header" style={{ background: 'var(--bg-subtle)' }}>
                <h3 style={{ fontSize: '11px', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Project List</h3>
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
                  {paginatedProjects.length > 0 ? paginatedProjects.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '24px', height: '24px', background: 'var(--bg-subtle)', borderRadius: '4px', fontSize: '9px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', border: '1px solid var(--border-dark)' }}>{p.teamLead?.charAt(0)}</div>
                            <span style={{ fontWeight: '700', color: 'var(--text-title)' }}>{p.teamLead}</span>
                          </div>
                          <span style={{ fontSize: '9px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>
                            ID: {p.projectNumber || '1'} | {p.registrationNumber} | BATCH: {p.batch}{p.department ? ` | DEPT: ${p.department}` : ''}{getProjectSections(p).length > 0 ? ` | SEC: ${getProjectSections(p).join(', ')}` : ''}
                          </span>
                        </div>
                      </td>
                      <td className="hide-tablet" style={{ color: '#64748b', fontSize: '11px' }}>
                        {p.members?.length > 0 ? p.members.map((m) => m.name).join(', ') : 'Solo (Lead Only)'}
                      </td>
                      <td className="hidden-mobile" style={{ color: '#94a3b8', fontSize: '11px' }}>
                        {formatDateGB(p.submittedAt)}
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => openProjectReview(p)}
                          className="link-text"
                          style={{ fontStyle: 'italic', display: 'inline-flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}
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

              <Pagination
                currentPage={safePage}
                totalItems={projects.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </div>
          </motion.div>
        )}

        {view === 'details' && selectedProject && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          >
            {detailsLoading ? (
              <ProjectReviewSkeleton />
            ) : (
            <>
            <div className="header-flex" style={{ marginBottom: '2rem', alignItems: 'center' }}>
              <button
                onClick={() => setView('list')}
                style={{
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-dark)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  color: 'var(--text-body)',
                  boxShadow: 'var(--shadow-sm)'
                }}
                title="Back to Project List"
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
                      <div className="project-meta-row">
                        <span>REG NO: {selectedProject.registrationNumber}</span>
                        {selectedProject.batch && <span>BATCH: {selectedProject.batch}</span>}
                        {selectedProject.department && <span>DEPT: {selectedProject.department}</span>}
                        {getProjectSections(selectedProject).length > 0 && <span>SEC: {getProjectSections(selectedProject).join(', ')}</span>}
                      </div>
                    </div>
                    <div>
                      <p className="official-label">Team Members</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                        {selectedProject.members?.length > 0 ? selectedProject.members.map((m, i) => (
                          <span key={i} className="status-badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-body)', border: '1px solid var(--border-dark)', fontSize: '9px', padding: '0.5rem 1rem', fontWeight: '800', display: 'flex', flexDirection: 'column' }}>
                            <span style={{ color: 'var(--text-title)' }}>{m.name?.toUpperCase()}</span>
                            <span style={{ fontSize: '7px', opacity: 0.6 }}>{m.registrationNumber}</span>
                          </span>
                        )) : (
                          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
                            Solo Project (Lead Only)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--border)', marginBottom: '2.5rem' }}>
                    <p className="official-label">Verification Links</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem' }}>
                      <a href={selectedProject.githubLink} target="_blank" rel="noreferrer" className="link-text" style={{ fontSize: '10px', textTransform: 'uppercase', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="stat-icon-box" style={{ width: '32px', height: '32px' }}><Github size={14} /></div>
                        GitHub Repository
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

                  <div>
                    <p className="official-label">Images Uploaded</p>
                    <div className="grid-2" style={{ marginTop: '0.75rem' }}>
                      <div
                        className="artifact-box artifact-box-clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => setPreviewImage({ src: getFileUrl(selectedProject.initialImageData || selectedProject.initialImageUrl), title: 'Output 1' })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPreviewImage({ src: getFileUrl(selectedProject.initialImageData || selectedProject.initialImageUrl), title: 'Output 1' });
                          }
                        }}
                      >
                        <ArtifactImage src={getFileUrl(selectedProject.initialImageData || selectedProject.initialImageUrl)} alt="Output 1" />
                        <div className="artifact-label">Output 1</div>
                      </div>
                      <div
                        className="artifact-box artifact-box-clickable"
                        role="button"
                        tabIndex={0}
                        onClick={() => setPreviewImage({ src: getFileUrl(selectedProject.finalImageData || selectedProject.finalImageUrl), title: 'Output 2' })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPreviewImage({ src: getFileUrl(selectedProject.finalImageData || selectedProject.finalImageUrl), title: 'Output 2' });
                          }
                        }}
                      >
                        <ArtifactImage src={getFileUrl(selectedProject.finalImageData || selectedProject.finalImageUrl)} alt="Output 2" />
                        <div className="artifact-label" style={{ background: '#e11d48' }}>Output 2</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div className="log-panel">
                  <p className="official-label" style={{ marginBottom: '0.5rem' }}>Verification Log</p>
                  <h3 className="log-title">
                    {selectedProject.status === 'Approved' ? <ShieldCheck size={28} style={{ color: '#10b981' }} /> : <Clock size={28} style={{ color: '#f59e0b' }} />}
                    {selectedProject.status === 'Approved' ? 'Validated' : selectedProject.status}
                  </h3>

                  <div className="merit-registry">
                    <div className="feedback-box">
                      {getReviewFeedbackDisplay(selectedProject)}
                    </div>

                    {selectedProject.status === 'Approved' && selectedProject.marks?.length > 0 && (
                      <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
                        <p className="official-label" style={{ marginBottom: '1.25rem' }}>Marks Awarded</p>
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
            </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {view === 'form' && (
          <motion.div
            key="form-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="submission-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setView('list');
            }}
          >
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.18 }}
              className="evidence-card submission-modal-card"
            >
              <div className="dossier-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="stat-icon-box">
                    <Plus size={20} style={{ color: '#94a3b8' }} />
                  </div>
                  <div>
                    <h3 className="section-title" style={{ fontSize: '1.25rem' }}>{isEditing ? 'Update Project Details' : 'New Project Submission'}</h3>
                    <p className="sub-title-registry" style={{ opacity: 0.5 }}>Submission Form</p>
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
                    <label className="official-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Registration Number</span>
                      {deriveSectionFromRegNo(formData.registrationNumber) && (
                        <span style={{ color: 'var(--brand-primary)' }}>
                          Section {deriveSectionFromRegNo(formData.registrationNumber)}
                        </span>
                      )}
                    </label>
                    <input type="text" name="registrationNumber" className="form-input" value={formData.registrationNumber} onChange={handleInputChange} required autoComplete="off" />
                  </div>
                  <div className="form-group">
                    <label className="official-label">Batch / Year (e.g., 2024-28)</label>
                    <input type="text" name="batch" className="form-input" placeholder="e.g. 2024-28" value={formData.batch} onChange={handleInputChange} required autoComplete="off" />
                  </div>
                  <div className="form-group">
                    <label className="official-label">Department (e.g., CSE, AI&DS)</label>
                    <div className="autocomplete-wrapper">
                      <input
                        type="text"
                        name="department"
                        className="form-input"
                        placeholder="Type e.g. CSE, AI&DS, Kalvium..."
                        value={formData.department}
                        onFocus={() => setShowDeptSuggestions(true)}
                        onBlur={() => setShowDeptSuggestions(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setShowDeptSuggestions(false);
                        }}
                        onChange={(e) => {
                          handleInputChange(e);
                          setShowDeptSuggestions(true);
                        }}
                        required
                        autoComplete="off"
                      />
                      {showDeptSuggestions && matchingDepartments.length > 0 && (
                        <div className="autocomplete-dropdown" role="listbox" aria-label="Matching departments">
                          {matchingDepartments.map((dept) => (
                            <button
                              key={dept}
                              type="button"
                              role="option"
                              aria-selected={formData.department.toUpperCase() === dept}
                              className="autocomplete-item"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectDepartment(dept);
                              }}
                            >
                              {dept}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="official-label">Team Members Count (Excluding Lead)</label>
                  <CustomSelect
                    variant="form"
                    value={formData.memberCount}
                    onChange={(count) => handleMemberCountChange({ target: { value: count } })}
                    options={[
                      { value: 0, label: 'None (Solo / Lead Only)' },
                      { value: 1, label: '1 Member' },
                      ...[2, 3, 4, 5, 6].map((num) => ({ value: num, label: `${num} Members` }))
                    ]}
                    ariaLabel="Team Members Count"
                  />
                </div>

                {formData.members.length > 0 && (
                <div className="submission-members-grid">
                  {formData.members.map((member, index) => (
                    <div key={index} style={{ background: 'var(--bg-subtle)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-dark)' }}>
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
                )}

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
                    <label className="official-label">Output 1</label>
                    <input type="file" name="initialImage" className="form-input" accept="image/*" onChange={handleFileChange} required={!isEditing} />
                  </div>
                  <div className="form-group">
                    <label className="official-label">Output 2</label>
                    <input type="file" name="finalImage" className="form-input" accept="image/*" onChange={handleFileChange} required={!isEditing} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                  <button type="submit" className="btn-portal" style={{ flex: 1, justifyContent: 'center' }} disabled={isSubmitting}>
                    {isSubmitting ? 'UPLOADING...' : (isEditing ? 'UPDATE SUBMISSION' : 'SUBMIT PROJECT')}
                  </button>
                </div>
              </form>
            </motion.div>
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
            <p style={{ marginTop: '1.5rem', fontWeight: '900', letterSpacing: '0.2em', fontSize: '12px' }}>Processing Submission</p>
          </motion.div>
        )}
      </AnimatePresence>

      <ImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
};

export default StudentDashboard;
