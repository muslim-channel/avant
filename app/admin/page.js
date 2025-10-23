'use client';

import React, { useState, useEffect, useContext } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import TableShimmer from "../components/tableShimmer";
import CLoader from "../components/cLoader";
import Space from "../components/space";
import * as XLSX from 'xlsx';
import { startTopLoader } from "@/functions";
import { getJobApplications, updateJobApplicationStatus, bulkUpdateJobApplications } from "../api";
import { AuthContext } from "../context_hooks/AuthContext";
import Link from "next/link";

export default function JobApplications() {
  // ======================== STATE ========================
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasApplications, setHasApplications] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Filter states
  const [activeFilters, setActiveFilters] = useState({});
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPositionModal, setShowPositionModal] = useState(false);

  // Bulk actions
  const [selectedApplications, setSelectedApplications] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const navigate = useRouter();
  const { user } = useContext(AuthContext);

  // ======================== FILTER OPTIONS ========================
  const filterOptions = {
    status: [
      "pending", "under_review", "approved", "rejected", "on_hold"
    ],
    position: [
      "Cleaner", "Bike Rider", "Construction"
    ]
  };

  // ======================== HELPER FUNCTIONS ========================
  const formatStatus = (status) => {
    const statusMap = {
      pending: "Pending",
      under_review: "Under Review",
      approved: "Approved",
      rejected: "Rejected",
      on_hold: "On Hold"
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      pending: "#f59e0b",
      under_review: "#3b82f6",
      approved: "#10b981",
      rejected: "#ef4444",
      on_hold: "#6b7280"
    };
    return colorMap[status] || "#6b7280";
  };

  // ======================== DATA LOADING ========================
  useEffect(() => {
    loadApplications();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const buildFilterParams = () => {
    const params = {};
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value && value !== '') params[key] = value;
    });
    return params;
  };

  const loadApplications = async (page = 1, isLoadMore = false) => {
    setLoading(true);
    try {
      const filterParams = buildFilterParams();
      const response = await getJobApplications({
        page: page,
        ...filterParams
      });

      if (response.success && response.data.results && response.data.results.length > 0) {
        if (isLoadMore) {
          setApplications(prev => [...prev, ...response.data.results]);
          setFilteredApplications(prev => [...prev, ...response.data.results]);
        } else {
          setApplications(response.data.results);
          setFilteredApplications(response.data.results);
        }
        setCurrentPage(page);
        setHasApplications(true);
        setHasMore(!!response.data.next);
      } else {
        setHasMore(false);
        if (!isLoadMore) setHasApplications(false);
      }
    } catch (error) {
      console.error("Error loading applications:", error);
      setHasMore(false);
      if (page === 1) setHasApplications(false);
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = () => {
    if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 100) {
      if (hasMore && !loading) {
        loadApplications(currentPage + 1, true);
      }
    }
  };

  // ======================== SEARCH & FILTER ========================
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term === '') {
      setFilteredApplications(applications);
    } else {
      const filtered = applications.filter(app => {
        return (
          app.full_name?.toLowerCase().includes(term) ||
          app.phone?.toLowerCase().includes(term) ||
          app.kin_contact?.toLowerCase().includes(term) ||
          app.application_number?.toLowerCase().includes(term) ||
          app.position?.toLowerCase().includes(term)
        );
      });
      setFilteredApplications(filtered);
    }
  };

  const handleFilterChange = (key, value) => {
    setActiveFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    setHasMore(true);
    loadApplications(1, false);
    closeAllModals();
  };

  const clearAllFilters = () => {
    setActiveFilters({});
    setCurrentPage(1);
    setHasMore(true);
    loadApplications(1, false);
  };

  const closeAllModals = () => {
    setShowStatusModal(false);
    setShowPositionModal(false);
    setShowBulkModal(false);
  };

  // Filter counts
  const getStatusCount = () => activeFilters.status ? 1 : 0;
  const getPositionCount = () => activeFilters.position ? 1 : 0;
  const getTotalCount = () => Object.values(activeFilters).filter(v => v && v !== '').length;

  // ======================== STATUS ACTIONS ========================
  const handleStatusAction = async (applicationId, newStatus) => {
    try {
      setLoading(true);
      const response = await updateJobApplicationStatus(applicationId, newStatus);

      if (response.success) {
        setApplications(prevApps =>
          prevApps.map(app =>
            app.id === applicationId
              ? { ...app, status: newStatus }
              : app
          )
        );
        setFilteredApplications(prevApps =>
          prevApps.map(app =>
            app.id === applicationId
              ? { ...app, status: newStatus }
              : app
          )
        );
        alert(`Application ${newStatus} successfully!`);
      } else {
        alert(`Failed to update application status. Please try again.`);
      }
    } catch (error) {
      console.error(`Error updating application status:`, error);
      alert(`Error updating application status. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  // ======================== BULK ACTIONS ========================
  const handleSelectApplication = (applicationId) => {
    setSelectedApplications(prev => {
      if (prev.includes(applicationId)) {
        return prev.filter(id => id !== applicationId);
      } else {
        return [...prev, applicationId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedApplications.length === filteredApplications.length) {
      setSelectedApplications([]);
    } else {
      setSelectedApplications(filteredApplications.map(app => app.id));
    }
  };

  const handleBulkStatusUpdate = async (newStatus) => {
    try {
      setLoading(true);
      const response = await bulkUpdateJobApplications(selectedApplications, newStatus);

      if (response.success) {
        setApplications(prevApps =>
          prevApps.map(app =>
            selectedApplications.includes(app.id)
              ? { ...app, status: newStatus }
              : app
          )
        );
        setFilteredApplications(prevApps =>
          prevApps.map(app =>
            selectedApplications.includes(app.id)
              ? { ...app, status: newStatus }
              : app
          )
        );
        setSelectedApplications([]);
        setShowBulkModal(false);
        alert(`${selectedApplications.length} applications updated successfully!`);
      } else {
        alert(`Failed to update applications. Please try again.`);
      }
    } catch (error) {
      console.error(`Error updating applications:`, error);
      alert(`Error updating applications. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  // ======================== EXPORT ========================
  const exportToExcel = () => {
    const exportData = filteredApplications.map((app, index) => ({
      '#': index + 1,
      'Application Number': app.application_number || 'N/A',
      'Full Name': app.full_name || 'N/A',
      'Position': app.position || 'N/A',
      'Phone': app.phone || 'N/A',
      'Next of Kin Contact': app.kin_contact || 'N/A',
      'Status': formatStatus(app.status),
      'Applied Date': app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Applications");

    const colWidths = [
      { wch: 5 },
      { wch: 20 },
      { wch: 25 },
      { wch: 15 },
      { wch: 18 },
      { wch: 18 },
      { wch: 15 },
      { wch: 15 }
    ];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `job_applications_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ======================== RENDER ========================
  return (
    <div className="job-applications-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Travellers KYC</h1>
          <Link href={"/admin/application"} className="text-decoration-none" >
            <button className="action-btn export" >
              <Icon icon="mdi:file-excel" />
              New KYC
            </button>
          </Link>
        </div>
      </div>

      <Space height={24} />

      {/* Stats and Actions Row */}
      <div className="stats-actions-row">
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe', color: '#3b82f6' }}>
              <Icon icon="mdi:file-document-outline" />
            </div>
            <div className="stat-content">
              <div className="stat-value">{applications.length}</div>
              <div className="stat-label">Total Applications</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Icon icon="mdi:clock-outline" />
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {applications.filter(app => app.status === 'pending').length}
              </div>
              <div className="stat-label">Pending Review</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dcfce7', color: '#10b981' }}>
              <Icon icon="mdi:check-circle-outline" />
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {applications.filter(app => app.status === 'approved').length}
              </div>
              <div className="stat-label">Approved</div>
            </div>
          </div>
        </div>

        <div className="actions-group">
          {selectedApplications.length > 0 && (
            <button className="action-btn bulk" onClick={() => setShowBulkModal(true)}>
              <Icon icon="mdi:checkbox-multiple-marked" />
              Bulk Action ({selectedApplications.length})
            </button>
          )}
          <button className="action-btn export" onClick={exportToExcel}>
            <Icon icon="mdi:file-excel" />
            Export Excel
          </button>
        </div>
      </div>

      <Space height={24} />

      {/* Search and Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-box">
          <Icon icon="mdi:magnify" className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, phone, or application number..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>

        <div className="filter-buttons">
          <button
            className={`filter-btn ${getStatusCount() > 0 ? 'active' : ''}`}
            onClick={() => setShowStatusModal(true)}
          >
            <Icon icon="mdi:filter-variant" />
            Status
            {getStatusCount() > 0 && <span className="filter-count">{getStatusCount()}</span>}
          </button>

          <button
            className={`filter-btn ${getPositionCount() > 0 ? 'active' : ''}`}
            onClick={() => setShowPositionModal(true)}
          >
            <Icon icon="mdi:briefcase" />
            Position
            {getPositionCount() > 0 && <span className="filter-count">{getPositionCount()}</span>}
          </button>

          {getTotalCount() > 0 && (
            <button className="filter-btn clear" onClick={clearAllFilters}>
              <Icon icon="mdi:close" />
              Clear All
            </button>
          )}
        </div>
      </div>

      <Space height={24} />

      {/* Applications Table */}
      {loading && applications.length === 0 ? (
        <table>
          <tbody>
            <TableShimmer rows={5} length={4} />
          </tbody>
        </table>
      ) : !hasApplications ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon icon="mdi:file-document-outline" />
          </div>
          <h3 className="empty-title">No Applications Found</h3>
          <p className="empty-text">
            There are no job applications to display at the moment.
          </p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedApplications.length === filteredApplications.length && filteredApplications.length > 0}
                      onChange={handleSelectAll}
                      className="checkbox"
                    />
                  </th>
                  <th>App #</th>
                  <th>Full Name</th>
                  <th>Position</th>
                  <th>Phone</th>
                  <th>Kin Contact</th>
                  <th>Photo</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      startTopLoader();
                      navigate.push(`/admin/job-applications/detail/${app.id}`);
                    }}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedApplications.includes(app.id)}
                        onChange={() => handleSelectApplication(app.id)}
                        className="checkbox"
                      />
                    </td>
                    <td className="app-number">{app.application_number || 'N/A'}</td>
                    <td className="applicant-name">{app.full_name || 'N/A'}</td>
                    <td>{app.position || 'N/A'}</td>
                    <td>{app.phone || 'N/A'}</td>
                    <td>{app.kin_contact || 'N/A'}</td>
                    <td>
                      {app.other_upload ? (
                        <a
                          href={app.other_upload}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="photo-link"
                        >
                          <Icon icon="mdi:image" />
                          View
                        </a>
                      ) : (
                        <span className="no-photo">No photo</span>
                      )}
                    </td>
                    <td>
                      <span
                        className="status-badge"
                        style={{ background: `${getStatusColor(app.status)}15`, color: getStatusColor(app.status) }}
                      >
                        {formatStatus(app.status)}
                      </span>
                    </td>
                    <td>{app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-button approve"
                          onClick={() => handleStatusAction(app.id, 'approved')}
                          title="Approve"
                        >
                          <Icon icon="mdi:check" />
                        </button>
                        <button
                          className="action-button reject"
                          onClick={() => handleStatusAction(app.id, 'rejected')}
                          title="Reject"
                        >
                          <Icon icon="mdi:close" />
                        </button>
                        <button
                          className="action-button view"
                          onClick={() => navigate.push(`/dashboard/applications/${app.id}`)}
                          title="View Details"
                        >
                          <Icon icon="mdi:eye" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {loading && applications.length > 0 && (
            <div className="loading-container">
              <CLoader />
            </div>
          )}
        </>
      )}

      {/* Status Filter Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icon icon="mdi:filter-variant" className="modal-icon" />
                Filter by Status
              </h3>
              <button className="modal-close" onClick={closeAllModals}>
                <Icon icon="mdi:close" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={activeFilters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {filterOptions.status.map(status => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={closeAllModals}>
                Cancel
              </button>
              <button className="modal-btn primary" onClick={applyFilters}>
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Position Filter Modal */}
      {showPositionModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icon icon="mdi:briefcase" className="modal-icon" />
                Filter by Position
              </h3>
              <button className="modal-close" onClick={closeAllModals}>
                <Icon icon="mdi:close" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Position</label>
                <select
                  className="form-select"
                  value={activeFilters.position || ''}
                  onChange={(e) => handleFilterChange('position', e.target.value)}
                >
                  <option value="">All Positions</option>
                  {filterOptions.position.map(position => (
                    <option key={position} value={position}>
                      {position}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={closeAllModals}>
                Cancel
              </button>
              <button className="modal-btn primary" onClick={applyFilters}>
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Actions Modal */}
      {showBulkModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icon icon="mdi:checkbox-multiple-marked" className="modal-icon" />
                Bulk Actions
              </h3>
              <button className="modal-close" onClick={closeAllModals}>
                <Icon icon="mdi:close" />
              </button>
            </div>
            <div className="modal-body">
              <p className="bulk-description">
                {selectedApplications.length} application(s) selected. Choose an action:
              </p>
              <div className="bulk-actions">
                <button
                  className="bulk-action-btn"
                  style={{ background: '#dcfce7', color: '#16a34a', border: '1px solid #86efac' }}
                  onClick={() => handleBulkStatusUpdate('approved')}
                >
                  <Icon icon="mdi:check-circle" style={{ marginRight: '8px' }} />
                  Approve Selected
                </button>
                <button
                  className="bulk-action-btn"
                  style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}
                  onClick={() => handleBulkStatusUpdate('rejected')}
                >
                  <Icon icon="mdi:close-circle" style={{ marginRight: '8px' }} />
                  Reject Selected
                </button>
                <button
                  className="bulk-action-btn"
                  style={{ background: '#dbeafe', color: '#2563eb', border: '1px solid #93c5fd' }}
                  onClick={() => handleBulkStatusUpdate('under_review')}
                >
                  <Icon icon="mdi:clock-outline" style={{ marginRight: '8px' }} />
                  Mark as Under Review
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={closeAllModals}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        
      `}</style>
    </div>
  );
}