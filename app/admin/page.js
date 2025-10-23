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
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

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
    preferred_country: [
      "UAE", "Saudi Arabia", "Qatar", "Kuwait", "Other"
    ],
    gender: ["Male", "Female"],
    education_level: [
      "High School", "Diploma", "Bachelor's Degree", "Master's Degree", "PHD"
    ],
    age_range: [
      "18-25", "26-35", "36-45", "46-55", "55+"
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

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  const isInAgeRange = (dateOfBirth, range) => {
    const age = calculateAge(dateOfBirth);
    if (age === 'N/A') return false;

    switch (range) {
      case "18-25": return age >= 18 && age <= 25;
      case "26-35": return age >= 26 && age <= 35;
      case "36-45": return age >= 36 && age <= 45;
      case "46-55": return age >= 46 && age <= 55;
      case "55+": return age >= 55;
      default: return true;
    }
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
          app.email?.toLowerCase().includes(term) ||
          app.phone_number?.toLowerCase().includes(term) ||
          app.application_number?.toLowerCase().includes(term) ||
          app.nationality?.toLowerCase().includes(term) ||
          app.position_applied?.toLowerCase().includes(term)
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
    setShowLocationModal(false);
    setShowDetailsModal(false);
    setShowBulkModal(false);
  };

  // Filter counts
  const getStatusCount = () => activeFilters.status ? 1 : 0;
  const getLocationCount = () => ['preferred_country'].filter(k => activeFilters[k]).length;
  const getDetailsCount = () => ['gender', 'education_level', 'age_range'].filter(k => activeFilters[k]).length;
  const getTotalCount = () => Object.values(activeFilters).filter(v => v && v !== '').length;

  // ======================== STATUS ACTIONS ========================
  const handleStatusAction = async (applicationId, newStatus) => {
    try {
      setLoading(true);
      const response = await updateJobApplicationStatus(applicationId, newStatus);

      if (response.success) {
        // Update the application in the local state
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
        // Update applications in local state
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
    const headers = [
      "Application #", "Name", "Phone", "Email", "Nationality", "Position",
      "Country", "Age", "Education", "Status", "Complete", "Created"
    ];
    const data = filteredApplications.map(app => [
      app.application_number,
      app.full_name,
      app.phone,
      app.email,
      app.nationality,
      app.position,
      app.country,
      app.age,
      app.education_level,
      formatStatus(app.status),
      app.is_complete ? 'Yes' : 'No',
      new Date(app.created_at).toLocaleDateString()
    ]);

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Job Applications");
    XLSX.writeFile(workbook, `job_applications_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ======================== RENDER ========================
  return (
    <div className="m-0 col-11 col-md-12 col-lg-12 mx-auto">
      {/* ==================== HEADER ==================== */}
      <div className="header-container">
        <div className="header-content">
          <div className="header-title-row">
            {/* <Icon
              icon="solar:arrow-left-outline"
              fontSize={24}
              className="back-btn"
              onClick={() => navigate.back()}
            /> */}
            <h2 className="page-title ObjectiveBold">Travel Applications Management</h2>
          </div>

          <div className="stats-actions-row">
            <div className="stats-card">
              <div className="stats-content">
                <span className="stats-label ObjectiveLight">Total Applications</span>
                <h3 className="stats-number ObjectiveBold">{filteredApplications.length.toLocaleString()}</h3>
              </div>
            </div>
            <div className="actions-group">
              {selectedApplications.length > 0 && (
                <button
                  className="action-btn tertiary ObjectiveRegular"
                  onClick={() => setShowBulkModal(true)}
                >
                  <Icon icon="solar:settings-outline" className="btn-icon" />
                  Bulk Actions ({selectedApplications.length})
                </button>
              )}
              <button className="action-btn primary ObjectiveRegular" onClick={exportToExcel}>
                <Icon icon="solar:download-outline" className="btn-icon" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MAIN CONTENT ==================== */}
      <div className="main-container">
        {/* Search */}
        <div className="search-container">
          <div className="search-input-wrapper">
            <Icon icon="solar:magnifer-outline" className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, email, phone, application number, or position..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="filters-container">
          <button
            className={`filter-btn ObjectiveRegular ${getStatusCount() > 0 ? 'active' : ''}`}
            onClick={() => setShowStatusModal(true)}
          >
            <Icon icon="solar:clipboard-check-outline" className="filter-icon" />
            Status {getStatusCount() > 0 && `(${getStatusCount()})`}
          </button>

          <button
            className={`filter-btn ObjectiveRegular ${getLocationCount() > 0 ? 'active' : ''}`}
            onClick={() => setShowLocationModal(true)}
          >
            <Icon icon="solar:map-point-outline" className="filter-icon" />
            Location {getLocationCount() > 0 && `(${getLocationCount()})`}
          </button>

          <button
            className={`filter-btn ObjectiveRegular ${getDetailsCount() > 0 ? 'active' : ''}`}
            onClick={() => setShowDetailsModal(true)}
          >
            <Icon icon="solar:user-outline" className="filter-icon" />
            Details {getDetailsCount() > 0 && `(${getDetailsCount()})`}
          </button>

          {getTotalCount() > 0 && (
            <button className="clear-filters-btn ObjectiveRegular" onClick={clearAllFilters}>
              <Icon icon="solar:close-circle-outline" className="filter-icon" />
              Clear All ({getTotalCount()})
            </button>
          )}
        </div>

        {/* Active Filters */}
        {getTotalCount() > 0 && (
          <div className="active-filters-container">
            <h6 className="active-filters-title ObjectiveBold">Active Filters:</h6>
            <div className="filter-tags">
              {Object.entries(activeFilters).map(([key, value]) => {
                if (!value) return null;
                let label = key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                let displayValue = value;

                if (key === 'status') {
                  displayValue = formatStatus(value);
                }

                return (
                  <span key={key} className="filter-tag ObjectiveRegular">
                    {label}: {displayValue}
                    <Icon
                      icon="solar:close-circle-outline"
                      className="tag-close"
                      onClick={() => handleFilterChange(key, '')}
                    />
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Table */}
        <div className="table-container">
          <table className="applications-table">
            <thead>
              <tr>
                <th>Application #</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Nationality</th>
                <th>Country</th>
                <th>Age</th>
                <th>Education</th>
                <th>Status</th>
                <th>Submited</th>
                <th>Actions</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {hasApplications ? (
                filteredApplications.length > 0 ? (
                  filteredApplications.map((application, index) => (
                    <tr
                      key={index}
                      className="table-row"
                    >
                      <td className="app-number-cell ObjectiveBold">{application.application_number}</td>
                      <td
                        className="name-cell ObjectiveBold clickable-cell"
                        onClick={() => {
                          startTopLoader();
                          navigate.push(`/admin/job-applications/detail/${application.id}`);
                        }}
                      >
                        {application.full_name}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }} className="phone-cell ObjectiveRegular ">{application.phone}</td>
                      <td className="email-cell ObjectiveRegular">{application.email}</td>
                      <td className="ObjectiveRegular">{application.nationality}</td>
                      <td className="ObjectiveRegular">{application.country}</td>
                      <td className="ObjectiveRegular">{application.age}</td>
                      <td className="education-cell ObjectiveRegular">{application.education_level}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{
                            backgroundColor: `${getStatusColor(application.status)}20`,
                            color: getStatusColor(application.status)
                          }}
                        >
                          {formatStatus(application.status)}
                        </span>
                      </td>
                      <td className="ObjectiveRegular">{new Date(application.created_at).toLocaleDateString()}</td>
                      <td>
                        <Icon
                          icon="solar:arrow-right-outline"
                          className="arrow-icon"
                          onClick={() => {
                            startTopLoader();
                            navigate.push(`/admin/job-applications/detail/${application.id}`);
                          }}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <TableShimmer rows={10} length={15} />
                )
              ) : (
                <tr>
                  <td colSpan="15" className="empty-state">
                    <Icon icon="solar:document-outline" className="empty-icon" />
                    <div className="empty-content">
                      <h5 className="empty-title ObjectiveBold">No Applications Found</h5>
                      <p className="empty-text ObjectiveLight">Try adjusting your search or filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="loading-container">
            <CLoader />
          </div>
        )}
      </div>

      {/* ==================== STATUS FILTER MODAL ==================== */}
      {showStatusModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:clipboard-check-outline" className="modal-icon" />
                Status Filters
              </h5>
              <button className="modal-close" onClick={() => setShowStatusModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label ObjectiveBold">Application Status</label>
                <select
                  className="form-select ObjectiveRegular"
                  value={activeFilters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {filterOptions.status.map(status => (
                    <option key={status} value={status}>{formatStatus(status)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => handleFilterChange('status', '')}>
                Clear
              </button>
              <button className="modal-btn primary" onClick={applyFilters}>Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LOCATION FILTER MODAL ==================== */}
      {showLocationModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:map-point-outline" className="modal-icon" />
                Location Filters
              </h5>
              <button className="modal-close" onClick={() => setShowLocationModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label ObjectiveBold">Preferred Country</label>
                <select
                  className="form-select ObjectiveRegular"
                  value={activeFilters.preferred_country || ''}
                  onChange={(e) => handleFilterChange('preferred_country', e.target.value)}
                >
                  <option value="">All Countries</option>
                  {filterOptions.preferred_country.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => handleFilterChange('preferred_country', '')}>
                Clear
              </button>
              <button className="modal-btn primary" onClick={applyFilters}>Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== DETAILS FILTER MODAL ==================== */}
      {showDetailsModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:user-outline" className="modal-icon" />
                Applicant Details Filters
              </h5>
              <button className="modal-close" onClick={() => setShowDetailsModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label ObjectiveBold">Gender</label>
                  <select
                    className="form-select ObjectiveRegular"
                    value={activeFilters.gender || ''}
                    onChange={(e) => handleFilterChange('gender', e.target.value)}
                  >
                    <option value="">All Genders</option>
                    {filterOptions.gender.map(gender => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label ObjectiveBold">Education Level</label>
                  <select
                    className="form-select ObjectiveRegular"
                    value={activeFilters.education_level || ''}
                    onChange={(e) => handleFilterChange('education_level', e.target.value)}
                  >
                    <option value="">All Levels</option>
                    {filterOptions.education_level.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label ObjectiveBold">Age Range</label>
                  <select
                    className="form-select ObjectiveRegular"
                    value={activeFilters.age_range || ''}
                    onChange={(e) => handleFilterChange('age_range', e.target.value)}
                  >
                    <option value="">All Ages</option>
                    {filterOptions.age_range.map(range => (
                      <option key={range} value={range}>{range}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => {
                handleFilterChange('gender', '');
                handleFilterChange('education_level', '');
                handleFilterChange('age_range', '');
              }}>
                Clear
              </button>
              <button className="modal-btn primary" onClick={applyFilters}>Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BULK ACTIONS MODAL ==================== */}
      {showBulkModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:settings-outline" className="modal-icon" />
                Bulk Actions ({selectedApplications.length} selected)
              </h5>
              <button className="modal-close" onClick={() => setShowBulkModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <p className="bulk-description ObjectiveRegular">
                Select an action to apply to {selectedApplications.length} selected application(s):
              </p>
              <div className="bulk-actions">
                {filterOptions.status.map(status => (
                  <button
                    key={status}
                    className="bulk-action-btn ObjectiveRegular"
                    onClick={() => handleBulkStatusUpdate(status)}
                    style={{
                      backgroundColor: `${getStatusColor(status)}20`,
                      color: getStatusColor(status),
                      border: `1px solid ${getStatusColor(status)}`
                    }}
                  >
                    Mark as {formatStatus(status)}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => setShowBulkModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Space height="50px" />

      <style jsx>{`
        :root {
          --background: #ffffff;
          --foreground: #ffffff;
          --primary: #018E6F;
          --primary-light: #018e6fa0;
          --primary-dark: #017559;
          --secondary: #BED631;
          --secondary-light: #bdd63181;
        }

        .header-container {
          background: var(--background);
          padding: 24px;
          margin: 16px;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          border: 1px solid #f0f0f0;
        }

        .header-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .header-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .back-btn {
          color: #6b7280;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .back-btn:hover {
          color: var(--primary);
        }

        .page-title {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .stats-actions-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
        }

        .stats-card {
          background: linear-gradient(135deg, var(--secondary-light), var(--secondary));
          padding: 20px;
          border-radius: 12px;
          min-width: 200px;
        }

        .stats-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stats-label {
          font-size: 14px;
          color: #6b7280;
        }

        .stats-number {
          font-size: 32px;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .actions-group {
          display: flex;
          gap: 12px;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }

        .action-btn.primary {
          background: var(--primary);
          color: white;
          border: 1px solid var(--primary);
        }

        .action-btn.primary:hover {
          background: var(--primary-dark);
          color: var(--primary);
          transform: translateY(-1px);
        }

        .action-btn.secondary {
          background: white;
          color: var(--primary);
          border: 1px solid var(--primary);
        }

        .action-btn.secondary:hover {
          background: var(--primary-light);
          color: white;
        }

        .action-btn.tertiary {
          background: #f59e0b;
          color: white;
        }

        .action-btn.tertiary:hover {
          background: #d97706;
          transform: translateY(-1px);
        }

        .btn-icon {
          font-size: 16px;
        }

        .main-container {
          background: var(--background);
          padding: 24px;
          margin: 16px;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          border: 1px solid #f0f0f0;
        }

        .search-container {
          margin-bottom: 24px;
        }

        .search-input-wrapper {
          position: relative;
          max-width: 600px;
        }

        
        .search-input {
          width: 100%;
          padding: 16px 16px 16px 48px;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          font-size: 14px;
          background: white;
          transition: border-color 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
        }

        .filters-container {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 24px;
        }

        .filter-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          font-size: 14px;
          color: #374151;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-btn:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        .filter-btn.active {
          background: var(--primary);
          border-color: var(--primary);
          color: white;
        }

        .clear-filters-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: #fee2e2;
          border: 1px solid #fca5a5;
          border-radius: 10px;
          font-size: 14px;
          color: #dc2626;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .clear-filters-btn:hover {
          background: #fecaca;
        }

        .filter-icon {
          font-size: 16px;
        }

        .active-filters-container {
          background: white;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 24px;
          border: 1px solid #e5e7eb;
        }

        .active-filters-title {
          font-size: 16px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 12px;
        }

        .filter-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .filter-tag {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: var(--primary);
          color: white;
          border-radius: 8px;
          font-size: 12px;
        }

        .tag-close {
          cursor: pointer;
          font-size: 14px;
          opacity: 0.8;
          transition: opacity 0.2s ease;
        }

        .tag-close:hover {
          opacity: 1;
        }

        .table-container {
          border-radius: 12px;
          overflow-x: auto;
          overflow-y: visible;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          border: 1px solid #e5e7eb;
          -webkit-overflow-scrolling: touch;
        }

        .applications-table {
          width: 100%;
          min-width: 1400px;
          background: white;
          border-collapse: collapse;
        }

        .applications-table thead {
          background: var(--primary);
        }

        .applications-table th {
          padding: 16px 12px;
          text-align: left;
          font-size: 14px;
          font-weight: 600;
          color: white;
          border-bottom: 1px solid var(--primary-dark);
          white-space: nowrap;
          position: sticky;
          top: 0;
          background: var(--primary);
          z-index: 10;
        }

        .applications-table td {
          padding: 16px 12px;
          font-size: 14px;
          color: #374151;
          border-bottom: 1px solid #f3f4f6;
          vertical-align: middle;
          white-space: nowrap;
        }

        .applications-table td.name-cell,
        .applications-table td.position-cell,
        .applications-table td.education-cell {
          max-width: 150px;
          white-space: normal;
          word-wrap: break-word;
        }

        .applications-table td.email-cell {
          max-width: 180px;
          white-space: normal;
          word-wrap: break-word;
        }

        .applications-table td.phone-cell {
          max-width: 120px;
          white-space: normal;
          word-wrap: break-word;
        }

        .table-row {
          transition: background-color 0.2s ease;
        }

        .table-row:hover {
          background: #f9fafb;
        }

        .app-number-cell {
          font-weight: 600;
          color: var(--primary);
        }

        .name-cell {
          font-weight: 600;
        }

        .clickable-cell {
          cursor: pointer;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
        }

        .action-buttons {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .action-button-group {
          display: flex;
          gap: 8px;
        }

        .action-button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: transparent;
        }

        .action-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .action-button.approve {
          color: #16a34a;
          border: 1px solid #16a34a;
        }

        .action-button.approve:hover:not(:disabled) {
          background: #16a34a;
          color: white;
        }

        .action-button.reject {
          color: #dc2626;
          border: 1px solid #dc2626;
        }

        .action-button.reject:hover:not(:disabled) {
          background: #dc2626;
          color: white;
        }

        .action-button.review {
          color: #3b82f6;
          border: 1px solid #3b82f6;
        }

        .action-button.review:hover:not(:disabled) {
          background: #3b82f6;
          color: white;
        }

        .completion-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: 16px;
          font-size: 11px;
          font-weight: 500;
        }

        .completion-badge.complete {
          background: #dcfce7;
          color: #16a34a;
        }

        .completion-badge.incomplete {
          background: #fef3c7;
          color: #d97706;
        }

        .completion-icon {
          font-size: 12px;
        }

        .action-button svg {
          font-size: 16px;
        }

        .arrow-icon {
          color: var(--primary);
          font-size: 18px;
          cursor: pointer;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-icon {
          font-size: 64px;
          color: #d1d5db;
          margin-bottom: 16px;
        }

        .empty-title {
          font-size: 20px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .empty-text {
          color: #9ca3af;
          margin: 0;
        }

        .loading-container {
          text-align: center;
          padding: 32px;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
        }

        .modal-container {
          background: white;
          border-radius: 16px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 20px;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .modal-icon {
          font-size: 24px;
          color: var(--primary);
        }

        .modal-close {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          color: #6b7280;
          transition: all 0.2s ease;
        }

        .modal-close:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .modal-close svg {
          font-size: 24px;
        }

        .modal-body {
          padding: 24px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
        }

        .form-select {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          transition: border-color 0.2s ease;
        }

        .form-select:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 24px;
          border-top: 1px solid #e5e7eb;
        }

        .modal-btn {
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .modal-btn.primary {
          background: var(--primary);
          color: white;
        }

        .modal-btn.primary:hover {
          background: var(--primary-dark);
        }

        .modal-btn.secondary {
          background: white;
          color: #6b7280;
          border: 1px solid #e5e7eb;
        }

        .modal-btn.secondary:hover {
          background: #f9fafb;
          color: #374151;
        }

        .bulk-description {
          margin-bottom: 20px;
          color: #6b7280;
        }

        .bulk-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .bulk-action-btn {
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }

        .bulk-action-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        @media (max-width: 768px) {
          .stats-actions-row {
            flex-direction: column;
            align-items: stretch;
          }

          .actions-group {
            justify-content: center;
            flex-wrap: wrap;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .modal-container {
            width: 95%;
            margin: 20px;
          }

          .page-title {
            font-size: 24px;
          }

          .table-container {
            margin: 0 -16px;
            border-radius: 0;
            border-left: none;
            border-right: none;
          }

          .applications-table {
            min-width: 1500px;
          }

          .applications-table th {
            padding: 12px 8px;
            font-size: 12px;
          }

          .applications-table td {
            padding: 12px 8px;
            font-size: 12px;
          }

          .action-button {
            width: 28px;
            height: 28px;
          }

          .status-badge {
            padding: 2px 8px;
            font-size: 10px;
          }

          .bulk-actions {
            gap: 8px;
          }

          .bulk-action-btn {
            padding: 10px 12px;
            font-size: 13px;
          }
        }
      `}</style>
    </div>
  );
}