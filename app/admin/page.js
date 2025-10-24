'use client';

import React, { useState, useEffect, useContext } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import TableShimmer from "../components/tableShimmer";
import CLoader from "../components/cLoader";
import Space from "../components/space";
import * as XLSX from 'xlsx';
import { startTopLoader } from "@/functions";
import { getJobApplications, updateJobApplicationStatus, bulkUpdateJobApplications, getJobApplicationStatistics } from "../api";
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
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
  });
  // Filter states
  const [activeFilters, setActiveFilters] = useState({});
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPositionModal, setShowPositionModal] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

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
    fetchStatistics();
    loadApplications(1);
  }, []);

  const buildFilterParams = () => {
    const params = {};
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value && value !== '') params[key] = value;
    });
    // Add search term to params if present
    if (searchTerm && searchTerm.trim() !== '') {
      params.search = searchTerm.trim();
    }
    return params;
  };

  const fetchStatistics = async () => {
    try {
      const result = await getJobApplicationStatistics({
        user_id: user?.id,
        registra: "ezvisa"
      });

      if (result.success) {
        setStats({
          totalApplications: result.data.total,
          pendingApplications: result.data.total_pending,
          approvedApplications: result.data.total_approved
        });
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const loadApplications = async (page = 1) => {
    setLoading(true);
    try {
      const filterParams = buildFilterParams();
      const response = await getJobApplications({
        page: page,
        registra: "ezvisa",
        user_id: user.id,
        ...filterParams
      });

      if (response.success && response.data.results && response.data.results.length > 0) {
        setApplications(response.data.results);
        setFilteredApplications(response.data.results);
        setCurrentPage(page);
        setHasApplications(true);

        // Calculate total pages from the response
        if (response.data.count) {
          const itemsPerPage = response.data.results.length;
          setTotalCount(response.data.count);
          setTotalPages(Math.ceil(response.data.count / itemsPerPage));
        }
      } else {
        if (page === 1) {
          setHasApplications(false);
          setApplications([]);
          setFilteredApplications([]);
        }
      }
    } catch (error) {
      console.error("Error loading applications:", error);
      if (page === 1) {
        setHasApplications(false);
        setApplications([]);
        setFilteredApplications([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // ======================== PAGINATION ========================
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      loadApplications(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) {
          pages.push(i);
        }
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      if (!pages.includes(totalPages)) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // ======================== SEARCH & FILTER ========================
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    setCurrentPage(1);
    loadApplications(1);
  };

  const handleFilterChange = (key, value) => {
    setActiveFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    loadApplications(1);
    closeAllModals();
  };

  const clearAllFilters = () => {
    setActiveFilters({});
    setCurrentPage(1);
    loadApplications(1);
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
  const exportToExcel = async () => {
    setExportLoading(true);
    try {
      // Fetch ALL data without pagination
      const filterParams = buildFilterParams();
      const exportParams = {
        registra: "ezvisa",
        user_id: user.id,
        export: "yes",
        ...filterParams,
        // Don't include page parameter to get all results
        // Or you can set a very high page_size if your API supports it
        // page_size: 10000 // Adjust based on your API's max page size
      };

      const response = await getJobApplications(exportParams);

      if (response.success && response.data.results && response.data.results.length > 0) {
        const dataToExport = response.data.results;

        // Format data for Excel
        const formattedData = dataToExport.map((app, index) => ({
          'No.': index + 1,
          'Application Number': app.application_number || 'N/A',
          'Full Name': app.full_name || 'N/A',
          'Phone': app.phone || 'N/A',
          'Email': app.email || 'N/A',
          'Date of Birth': app.date_of_birth || 'N/A',
          'Gender': app.gender || 'N/A',
          'Position': app.position || 'N/A',
          'Education Level': app.education_level || 'N/A',
          'Preferred Country': app.preferred_country || 'N/A',
          'Next of Kin': app.next_of_kin || 'N/A',
          'Kin Contact': app.kin_contact || 'N/A',
          'Status': formatStatus(app.status),
          'Date Applied': app.created_at ? new Date(app.created_at).toLocaleDateString() : 'N/A'
        }));

        // Create workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(formattedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Job Applications');

        // Auto-size columns
        const maxWidth = 50;
        const colWidths = Object.keys(formattedData[0] || {}).map(key => ({
          wch: Math.min(
            maxWidth,
            Math.max(
              key.length,
              ...formattedData.map(row => String(row[key] || '').length)
            )
          )
        }));
        worksheet['!cols'] = colWidths;

        // Generate filename with timestamp
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `job_applications_${timestamp}.xlsx`;

        // Export file
        XLSX.writeFile(workbook, filename);

        alert(`Successfully exported ${dataToExport.length} applications!`);
      } else {
        alert('No data available to export.');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Error exporting data. Please try again.');
    } finally {
      setExportLoading(false);
    }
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
              <div className="stat-value">{stats.totalApplications}</div>
              <div className="stat-label">Total Applications</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Icon icon="mdi:clock-outline" />
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {stats.pendingApplications}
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
                {stats.approvedApplications}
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
        <div className="table-container">
          <table className="applications-table">
            <tbody>
              <TableShimmer rows={10} length={15} /></tbody>
          </table>
        </div>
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
                    className="table-row"
                    style={{ cursor: "pointer" }}
                    onClick={(e) => {
                      if (e.target.type !== 'checkbox' && !e.target.closest('button')) {
                        navigate.push(`/admin/job-applications/detail/${app.id}`);
                      }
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
                          onClick={() => navigate.push(`/admin/job-applications/detail/${app.id}`)}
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

          {/* Pagination Component */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Showing page {currentPage} of {totalPages} ({totalCount} total applications)
              </div>

              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <Icon icon="mdi:chevron-left" />
                  Previous
                </button>

                <div className="page-numbers">
                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                        ...
                      </span>
                    ) : (
                      <button
                        key={page}
                        className={`page-number ${currentPage === page ? 'active' : ''}`}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </button>
                    )
                  ))}
                </div>

                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <Icon icon="mdi:chevron-right" />
                </button>
              </div>
            </div>
          )}

          {loading && (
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
        .pagination-container {
          margin-top: 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          padding: 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .pagination-info {
          color: #6b7280;
          font-size: 14px;
        }

        .pagination {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pagination-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 8px 16px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          color: #374151;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pagination-btn:hover:not(:disabled) {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .page-numbers {
          display: flex;
          align-items: center;
          gap: 5px;
          margin: 0 10px;
        }

        .page-number {
          min-width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          color: #374151;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .page-number:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .page-number.active {
          background: #3b82f6;
          border-color: #3b82f6;
          color: white;
        }

        .pagination-ellipsis {
          padding: 0 8px;
          color: #9ca3af;
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .pagination {
            flex-wrap: wrap;
            justify-content: center;
          }

          .page-numbers {
            margin: 0;
          }

          .page-number {
            min-width: 35px;
            height: 35px;
            font-size: 13px;
          }

          .pagination-btn {
            padding: 6px 12px;
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
}