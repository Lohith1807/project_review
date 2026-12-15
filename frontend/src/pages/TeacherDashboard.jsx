import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, CheckCircle, Clock, AlertCircle, FileText,
  Download, ArrowUpRight, Inbox, Trash2, MoreVertical,
  Edit3, AlertTriangle
} from 'lucide-react';
import projectService from '../services/projectService';
import useDialog from '../hooks/useDialog';
import { DashboardSkeleton } from '../components/Skeleton';
import CustomSelect from '../components/CustomSelect';
import Pagination from '../components/Pagination';
import { formatDateGB, getProjectSections, getStatusBadgeClass, sortDepartments } from '../utils/formatters';

const PAGE_SIZE = 20;

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { showAlert, showConfirm } = useDialog();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [availableBatches, setAvailableBatches] = useState([]);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [isExporting, setIsExporting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const closeMenu = (e) => {
      if (!e.target.closest('.options-menu-wrapper')) {
        setOpenMenuId(null);
      }
    };
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('click', closeMenu);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const fetchAvailableBatches = useCallback(async () => {
    try {
      const batches = await projectService.getUniqueBatches();
      setAvailableBatches(batches);
    } catch (err) {
      console.error('Failed to fetch batches:', err);
    }
  }, []);

  const fetchAvailableDepartments = useCallback(async () => {
    try {
      const depts = await projectService.getUniqueDepartments();
      setAvailableDepartments(depts);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const list = await projectService.getAllProjects();
      setProjects(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    fetchAvailableBatches();
    fetchAvailableDepartments();
  }, [fetchProjects, fetchAvailableBatches, fetchAvailableDepartments]);

  const handleDelete = async (id) => {
    setOpenMenuId(null);
    const confirmed = await showConfirm({
      title: 'Delete Project',
      message: 'Are you sure you want to permanently delete this project?',
      confirmLabel: 'Delete Project',
      cancelLabel: 'Cancel',
      variant: 'danger'
    });
    if (!confirmed) return;

    try {
      await projectService.deleteProject(id);
      fetchProjects();
    } catch (err) {
      console.error(err);
      await showAlert({
        title: 'Delete Failed',
        message: 'Failed to delete project. Please try again.',
        variant: 'error'
      });
    }
  };

  const handleMarkNeedsImprovement = async (project) => {
    setOpenMenuId(null);
    try {
      await projectService.evaluateProject(project._id, {
        feedback: project.feedback || '',
        status: 'Needs Improvement',
        marks: project.marks || []
      });
      await fetchProjects();
    } catch (err) {
      console.error(err);
      await showAlert({
        title: 'Update Failed',
        message: err.message || 'Failed to update project status.',
        variant: 'error'
      });
    }
  };

  const renderOptionsMenu = (project, alignLeft = false) => (
    <div className="options-menu-wrapper">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpenMenuId((prev) => (prev === project._id ? null : project._id));
        }}
        className="options-trigger-btn"
        aria-label="Project options"
        aria-expanded={openMenuId === project._id}
        title="Options"
      >
        <MoreVertical size={15} />
      </button>

      {openMenuId === project._id && (
        <div
          className={`options-dropdown ${alignLeft ? 'options-dropdown-left' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="options-item"
            onClick={() => {
              setOpenMenuId(null);
              navigate(`/project/${project._id}?edit=1`);
            }}
          >
            <Edit3 size={13} />
            <span>Edit Review</span>
          </button>

          {project.status === 'Approved' && (
            <button
              type="button"
              className="options-item options-item-warning"
              onClick={() => handleMarkNeedsImprovement(project)}
            >
              <AlertTriangle size={13} />
              <span>Mark as Needs Improvement</span>
            </button>
          )}

          <button
            type="button"
            className="options-item options-item-danger"
            onClick={() => handleDelete(project._id)}
          >
            <Trash2 size={13} />
            <span>Delete Project</span>
          </button>
        </div>
      )}
    </div>
  );

  const handleExportAll = async () => {
    if (projects.length === 0) {
      await showAlert({
        title: 'Nothing to Export',
        message: 'No projects available to export.',
        variant: 'info'
      });
      return;
    }

    setIsExporting(true);
    try {
      await projectService.exportAllProjectsExcel();
    } catch (err) {
      console.error('Export Error:', err);
      await showAlert({
        title: 'Export Failed',
        message: err.message ? `Export failed: ${err.message}` : 'Failed to export report. Check server connectivity.',
        variant: 'error'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const deptOptions = sortDepartments(
    Array.from(
      new Set([
        ...availableDepartments,
        ...projects.map((p) => p.department).filter(Boolean)
      ])
    )
  );

  const sectionOptions = deptFilter === 'All'
    ? []
    : Array.from(
        new Set(
          projects
            .filter((p) => {
              const matchesBatch = batchFilter === 'All' || p.batch === batchFilter;
              return matchesBatch && p.department === deptFilter;
            })
            .flatMap((p) => getProjectSections(p))
        )
      ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const filteredProjects = projects.filter((p) => {
    const projectSections = getProjectSections(p);
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      p.teamLead?.toLowerCase().includes(searchLower) ||
      p.registrationNumber?.toLowerCase().includes(searchLower) ||
      p.department?.toLowerCase().includes(searchLower) ||
      projectSections.some((sec) => sec.toLowerCase().includes(searchLower)) ||
      p.members?.some((m) =>
        m.name?.toLowerCase().includes(searchLower) ||
        m.registrationNumber?.toLowerCase().includes(searchLower)
      );
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesBatch = batchFilter === 'All' || p.batch === batchFilter;
    const matchesDept = deptFilter === 'All' || p.department === deptFilter;
    const matchesSection = deptFilter === 'All' || sectionFilter === 'All' || projectSections.includes(sectionFilter);
    return matchesSearch && matchesStatus && matchesBatch && matchesDept && matchesSection;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, batchFilter, deptFilter, sectionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = filteredProjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: FileText, color: 'text-blue-600' },
    { label: 'Pending Review', value: projects.filter((p) => p.status === 'Submitted' || p.status === 'Pending').length, icon: Clock, color: 'text-amber-500' },
    { label: 'Validated Records', value: projects.filter((p) => p.status === 'Approved').length, icon: CheckCircle, color: 'text-emerald-600' },
    { label: 'Needs Revision', value: projects.filter((p) => p.status === 'Needs Improvement').length, icon: AlertCircle, color: 'text-rose-600' }
  ];

  if (loading) return <DashboardSkeleton showStats />;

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
            <Search size={14} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search Lead..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <CustomSelect
            className="mobile-status-select"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={['All', 'Submitted', 'Approved', 'Needs Improvement']}
            ariaLabel="Filter by status"
          />

          <div className="filter-group desktop-only">
            {['All', 'Submitted', 'Approved', 'Needs Improvement'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`filter-btn ${statusFilter === s ? 'filter-btn-active' : ''}`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="registry-dropdowns" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
            <CustomSelect
              prefixLabel="Batch:"
              value={batchFilter}
              onChange={(val) => setBatchFilter(val)}
              options={[
                { value: 'All', label: 'All Batches' },
                ...availableBatches.map((b) => ({ value: b, label: b }))
              ]}
              ariaLabel="Filter by batch"
            />

            <CustomSelect
              prefixLabel="Dept:"
              value={deptFilter}
              onChange={(val) => {
                setDeptFilter(val);
                setSectionFilter('All');
              }}
              options={[
                { value: 'All', label: 'All Depts' },
                ...deptOptions.map((d) => ({ value: d, label: d }))
              ]}
              ariaLabel="Filter by department"
            />

            {deptFilter !== 'All' && sectionOptions.length > 0 && (
              <div className="filter-group section-filter-group" aria-label="Filter by section">
                {['All', ...sectionOptions].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectionFilter(sec)}
                    className={`filter-btn ${sectionFilter === sec ? 'filter-btn-active' : ''}`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            )}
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
              {paginatedProjects.length > 0 ? paginatedProjects.map((p) => {
                const projectSections = getProjectSections(p);
                return (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '28px', height: '28px', background: 'var(--bg-subtle)', borderRadius: '4px', fontSize: '10px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', border: '1px solid var(--border-dark)', textTransform: 'uppercase' }} className="hidden-mobile">{p.teamLead?.charAt(0)}</div>
                        <span style={{ fontWeight: '700', color: 'var(--text-title)' }}>{p.teamLead}</span>
                      </div>
                      <span style={{ fontSize: '9px', fontWeight: '800', color: '#e11d48', marginTop: '0.25rem' }}>
                        ID: {p.projectNumber || '1'} | {p.registrationNumber} | BATCH: {p.batch || '2024'}{p.department ? ` | DEPT: ${p.department}` : ''}{projectSections.length > 0 ? ` | SEC: ${projectSections.join(', ')}` : ''}
                      </span>

                      <div className="mobile-actions-stack" style={{ display: 'none', gap: '0.75rem', alignItems: 'center', marginTop: '0.75rem' }}>
                        <Link to={`/project/${p._id}`} className="link-text" style={{ fontStyle: 'italic', fontSize: '10px' }}>
                          Make Review <ArrowUpRight size={10} />
                        </Link>
                        {renderOptionsMenu(p, true)}
                      </div>
                    </div>
                  </td>
                  <td className="hide-tablet" style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>
                    {p.members?.length > 0 ? p.members.map((m) => m.name).join(', ') : 'Solo (Lead Only)'}
                  </td>
                  <td className="hidden-mobile" style={{ color: '#94a3b8' }}>
                    {formatDateGB(p.submittedAt)}
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(p.status)}`}>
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
                      {renderOptionsMenu(p)}
                    </div>
                  </td>
                </tr>
                );
              }) : (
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

        <Pagination
          currentPage={safePage}
          totalItems={filteredProjects.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default TeacherDashboard;
