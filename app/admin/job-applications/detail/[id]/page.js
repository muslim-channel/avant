'use client';

import React, { useState, useEffect, useContext } from "react";
import { Icon } from "@iconify/react";
import { useRouter, useParams } from "next/navigation";
import CLoader from "@/app/components/cLoader";
import Space from "@/app/components/space";
import { startTopLoader } from "@/functions";
import { getJobApplication, updateJobApplicationStatus } from "@/app/api";
import { AuthContext } from "@/app/context_hooks/AuthContext";

export default function ApplicantDetail() {
  // ======================== STATE ========================
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  const navigate = useRouter();
  const params = useParams();
  const { user } = useContext(AuthContext);
  const applicationId = params.id;

  // ======================== STATUS OPTIONS ========================
  const statusOptions = [
    { value: "pending", label: "Pending", color: "#f59e0b" },
    { value: "under_review", label: "Under Review", color: "#3b82f6" },
    { value: "approved", label: "Approved", color: "#10b981" },
    { value: "rejected", label: "Rejected", color: "#ef4444" },
    { value: "on_hold", label: "On Hold", color: "#6b7280" }
  ];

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

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ======================== DATA LOADING ========================
  useEffect(() => {
    if (applicationId) {
      loadApplicantDetails();
    }
  }, [applicationId]);

  const loadApplicantDetails = async () => {
    setLoading(true);
    try {
      const response = await getJobApplication(applicationId);

      if (response.success) {
        setApplicant(response.data);
        setReviewNotes(response.data.review_notes || '');
      } else {
        console.error("Failed to load applicant details");
        navigate.push('/admin/job-applications');
      }
    } catch (error) {
      console.error("Error loading applicant details:", error);
      navigate.push('/admin/job-applications');
    } finally {
      setLoading(false);
    }
  };

  // ======================== STATUS UPDATE ========================
  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      const response = await updateJobApplicationStatus(applicationId, newStatus, reviewNotes);

      if (response.success) {
        setApplicant(prev => ({ ...prev, status: newStatus, review_notes: reviewNotes }));
        setShowStatusModal(false);
        alert(`Application status updated to ${formatStatus(newStatus)} successfully!`);
      } else {
        alert("Failed to update status. Please try again.");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Error updating status. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  // ======================== RENDER ========================
  if (loading) {
    return (
      <div className="m-0 col-11 col-md-12 col-lg-12 mx-auto">
        <div className="loading-container">
          <CLoader />
          <p className="loading-text ObjectiveRegular">Loading applicant details...</p>
        </div>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="m-0 col-11 col-md-12 col-lg-12 mx-auto">
        <div className="error-container">
          <Icon icon="solar:document-outline" className="error-icon" />
          <h3 className="error-title ObjectiveBold">Applicant Not Found</h3>
          <p className="error-text ObjectiveRegular">The requested applicant could not be found.</p>
          <button
            className="back-to-list-btn ObjectiveRegular"
            onClick={() => navigate.push('/admin/job-applications')}
          >
            Back to Applications
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="m-0 col-11 col-md-12 col-lg-12 mx-auto px-0 px-md-3">
      {/* ==================== HEADER ==================== */}
      <div className="header-container">
        <div className="header-content">
          <div className="header-title-row">
            <Icon
              icon="solar:arrow-left-outline"
              fontSize={24}
              className="back-btn"
              onClick={() => {
                startTopLoader();
                navigate.push(`/admin`);
              }}
            />
            <div className="title-group">
              <h2 className="page-title ObjectiveBold">{applicant.full_name}</h2>
              <span className="application-number ObjectiveLight">
                Application #{applicant.application_number}
              </span>
            </div>
          </div>

          <div className="header-actions">
            <span
              className="current-status-badge"
              style={{
                backgroundColor: `${getStatusColor(applicant.status)}20`,
                color: getStatusColor(applicant.status)
              }}
            >
              {formatStatus(applicant.status)}
            </span>

            <button
              className="action-btn primary ObjectiveRegular"
              onClick={() => setShowStatusModal(true)}
            >
              <Icon icon="solar:settings-outline" className="btn-icon" />
              Update Status
            </button>
          </div>
        </div>
      </div>

      <Space height={24} />

      {/* ==================== APPLICATION DETAILS ==================== */}
      <div className="details-grid">
        {/* Left Side - All Information */}
        <div className="info-column">
          {/* Personal Info Card */}
          <div className="detail-card">
            <div className="card-header-bar">
              <Icon icon="solar:user-bold-duotone" className="header-icon" />
              <h3 className="card-heading">Personal Information</h3>
            </div>
            <div className="card-content">
              <div className="detail-row">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">{applicant.full_name || 'N/A'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Position</span>
                <span className="detail-value">{applicant.position || 'N/A'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone Number</span>
                <a href={`tel:${applicant.phone}`} className="detail-value phone-link">
                  <Icon icon="solar:phone-calling-bold" />
                  {applicant.phone || 'N/A'}
                </a>
              </div>
              <div className="detail-row">
                <span className="detail-label">Next of Kin Contact</span>
                <a href={`tel:${applicant.kin_contact}`} className="detail-value phone-link">
                  <Icon icon="solar:phone-calling-bold" />
                  {applicant.kin_contact || 'N/A'}
                </a>
              </div>
            </div>
          </div>

          {/* Application Status Card */}
          <div className="detail-card">
            <div className="card-header-bar">
              <Icon icon="solar:document-text-bold-duotone" className="header-icon" />
              <h3 className="card-heading">Application Status</h3>
            </div>
            <div className="card-content">
              <div className="detail-row">
                <span className="detail-label">Application Number</span>
                <span className="detail-value app-number">{applicant.application_number || 'N/A'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Current Status</span>
                <span
                  className="status-badge-inline"
                  style={{
                    backgroundColor: `${getStatusColor(applicant.status)}20`,
                    color: getStatusColor(applicant.status)
                  }}
                >
                  <Icon icon="solar:check-circle-bold" />
                  {formatStatus(applicant.status)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Submitted On</span>
                <span className="detail-value">{formatDateTime(applicant.created_at)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">{formatDateTime(applicant.updated_at)}</span>
              </div>
            </div>
          </div>

          {/* Review Notes if exists */}
          {applicant.review_notes && (
            <div className="detail-card">
              <div className="card-header-bar">
                <Icon icon="solar:notes-bold-duotone" className="header-icon" />
                <h3 className="card-heading">Review Notes</h3>
              </div>
              <div className="card-content">
                <div className="review-notes-text">{applicant.review_notes}</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side - Photo */}
        <div className="photo-column">
          <div className="detail-card photo-card-container">
            <div className="card-header-bar">
              <Icon icon="solar:gallery-bold-duotone" className="header-icon" />
              <h3 className="card-heading">Applicant Photo</h3>
            </div>
            <div className="photo-content">
              {applicant.other_upload ? (
                <>
                  <div className="photo-display">
                    <img
                      src={applicant.other_upload}
                      alt="Applicant"
                      className="applicant-image"
                    />
                  </div>
                  <a
                    href={applicant.other_upload}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="view-photo-btn"
                  >
                    <Icon icon="solar:eye-bold" />
                    View Full Size
                  </a>
                </>
              ) : (
                <div className="no-photo-state">
                  <Icon icon="solar:gallery-broken" className="no-photo-icon" />
                  <p className="no-photo-message">No photo uploaded</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== STATUS UPDATE MODAL ==================== */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title ObjectiveBold">
                <Icon icon="solar:settings-bold" className="modal-icon" />
                Update Application Status
              </h3>
              <button className="modal-close" onClick={() => setShowStatusModal(false)}>
                <Icon icon="solar:close-circle-bold" />
              </button>
            </div>

            <div className="modal-body">
              <div className="current-status-info">
                <p className="ObjectiveRegular" style={{ margin: 0, color: '#6b7280' }}>
                  Current Status: <strong>{formatStatus(applicant.status)}</strong>
                </p>
              </div>

              <div className="status-options">
                <label className="form-label ObjectiveBold">Select New Status</label>
                <div className="status-buttons">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`status-option-btn ${applicant.status === option.value ? 'current' : ''} ObjectiveRegular`}
                      style={{
                        backgroundColor: `${option.color}15`,
                        color: option.color,
                        border: `2px solid ${option.color}40`
                      }}
                      onClick={() => handleStatusUpdate(option.value)}
                      disabled={applicant.status === option.value || updating}
                    >
                      {option.label}
                      {applicant.status === option.value && ' (Current)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label ObjectiveBold">Review Notes (Optional)</label>
                <textarea
                  className="form-textarea ObjectiveRegular"
                  rows="4"
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Add any notes or comments about this application..."
                />
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="modal-btn secondary ObjectiveRegular"
                onClick={() => setShowStatusModal(false)}
                disabled={updating}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        :root {
          --primary: #1375ba;
          --primary-dark: #0f5f99;
          --primary-light: rgba(19, 117, 186, 0.1);
        }

        .loading-container,
        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
        }

        .loading-text {
          margin-top: 20px;
          color: #6b7280;
        }

        .error-icon {
          font-size: 64px;
          color: #d1d5db;
          margin-bottom: 20px;
        }

        .error-title {
          font-size: 24px;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .error-text {
          color: #6b7280;
          margin: 0 0 24px 0;
        }

        .back-to-list-btn {
          padding: 12px 24px;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .back-to-list-btn:hover {
          background: var(--primary-dark);
        }

        .header-container {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .header-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .header-title-row {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .back-btn {
          color: #6b7280;
          cursor: pointer;
          transition: color 0.2s;
        }

        .back-btn:hover {
          color: var(--primary);
        }

        .title-group {
          flex: 1;
        }

        .page-title {
          font-size: 28px;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .application-number {
          font-size: 14px;
          color: #6b7280;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
          justify-content: space-between;
        }

        .current-status-badge {
          display: inline-flex;
          align-items: center;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .action-btn.primary {
          background: var(--primary);
          color: white;
        }

        .action-btn.primary:hover {
          background: var(--primary-dark);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(19, 117, 186, 0.3);
        }

        .btn-icon {
          font-size: 18px;
        }

        /* Main Layout */
        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .info-column {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .photo-column {
          position: sticky;
          top: 24px;
          align-self: start;
        }

        /* Cards */
        .detail-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          overflow: hidden;
        }

        .card-header-bar {
          background: linear-gradient(135deg, #1375ba 0%, #0f5f99 100%);
          padding: 16px 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-icon {
          font-size: 22px;
          color: white;
        }

        .card-heading {
          font-size: 17px;
          font-weight: 600;
          color: white;
          margin: 0;
        }

        .card-content {
          padding: 24px;
        }

        /* Detail Rows */
        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid #f3f4f6;
          gap: 20px;
        }

        .detail-row:last-child {
          border-bottom: none;
        }

        .detail-label {
          font-size: 14px;
          font-weight: 600;
          color: #6b7280;
          flex-shrink: 0;
        }

        .detail-value {
          font-size: 15px;
          color: #1f2937;
          font-weight: 500;
          text-align: right;
          flex-shrink: 0;
        }

        .app-number {
          font-family: 'Courier New', monospace;
          color: var(--primary);
          font-weight: 600;
        }

        .phone-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
        }

        .phone-link:hover {
          text-decoration: underline;
        }

        .status-badge-inline {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
        }

        .review-notes-text {
          background: #f9fafb;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
          line-height: 1.6;
          color: #374151;
          white-space: pre-wrap;
        }

        /* Photo Card */
        .photo-card-container {
          height: fit-content;
        }

        .photo-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .photo-display {
          width: 100%;
          aspect-ratio: 16/9;
          overflow: hidden;
          border-radius: 12px;
          border: 3px solid #e5e7eb;
          background: #f9fafb;
        }

        .applicant-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .view-photo-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .view-photo-btn:hover {
          background: var(--primary-dark);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(19, 117, 186, 0.3);
        }

        .no-photo-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          background: #f9fafb;
          border-radius: 12px;
          border: 2px dashed #d1d5db;
        }

        .no-photo-icon {
          font-size: 64px;
          color: #d1d5db;
          margin-bottom: 12px;
        }

        .no-photo-message {
          color: #9ca3af;
          margin: 0;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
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
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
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
          padding: 4px;
          color: #6b7280;
          transition: color 0.2s;
          font-size: 28px;
        }

        .modal-close:hover {
          color: #374151;
        }

        .modal-body {
          padding: 24px;
        }

        .current-status-info {
          margin-bottom: 24px;
          padding: 16px;
          background: #f9fafb;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .status-options {
          margin-bottom: 24px;
        }

        .form-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 12px;
          display: block;
        }

        .status-buttons {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .status-option-btn {
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }

        .status-option-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .status-option-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-textarea {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          resize: vertical;
          min-height: 100px;
          font-family: inherit;
          transition: border-color 0.2s;
        }

        .form-textarea:focus {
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
          transition: all 0.2s;
        }

        .modal-btn.secondary {
          background: white;
          color: #6b7280;
          border: 1px solid #e5e7eb;
        }

        .modal-btn.secondary:hover {
          background: #f9fafb;
        }

        /* Responsive */
        @media (max-width: 968px) {
          .details-grid {
            grid-template-columns: 1fr;
          }

          .photo-column {
            position: static;
          }

          .header-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .detail-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .detail-label {
            flex: none;
          }

          .detail-value {
            text-align: left;
          }

          .status-buttons {
            grid-template-columns: 1fr;
          }

          .page-title {
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  );
}