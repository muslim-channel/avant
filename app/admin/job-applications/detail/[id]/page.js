'use client';

import React, { useState, useEffect, useContext } from "react";
import { Icon } from "@iconify/react";
import { useRouter, useParams } from "next/navigation";
import CLoader from "@/app/components/cLoader";
import Space from "@/app/components/space";
import { startTopLoader } from "@/functions";
// import { getJobApplication, updateJobApplicationStatus } from "../api";
import { getJobApplication, updateJobApplicationStatus } from "@/app/api";
import { AuthContext } from "@/app/context_hooks/AuthContext";


export default function ApplicantDetail() {
  // ======================== STATE ========================
  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [activeTab, setActiveTab] = useState('personal');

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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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

  // ======================== DOCUMENT DOWNLOAD ========================
  const handleDocumentDownload = (documentUrl, documentName) => {
    if (!documentUrl) {
      alert("Document not available");
      return;
    }

    // Open document in new tab
    window.open(documentUrl, '_blank');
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
    <div className="m-0 col-11 col-md-12 col-lg-12 mx-auto">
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
            <div className="status-section">
              <span
                className="current-status-badge"
                style={{
                  backgroundColor: `${getStatusColor(applicant.status)}20`,
                  color: getStatusColor(applicant.status)
                }}
              >
                {formatStatus(applicant.status)}
              </span>
              {applicant.is_complete ? (
                <span className="completion-badge complete">
                  <Icon icon="solar:check-circle-bold" className="completion-icon" />
                  Complete Application
                </span>
              ) : (
                <span className="completion-badge incomplete">
                  <Icon icon="solar:close-circle-bold" className="completion-icon" />
                  Incomplete Application
                </span>
              )}
            </div>

            <div className="action-buttons">
              {/* <button
                className="action-btn secondary ObjectiveRegular"
                onClick={() => setShowNotesModal(true)}
              >
                <Icon icon="solar:document-text-outline" className="btn-icon" />
                Add Notes
              </button> */}
              {/* <button
                className="action-btn primary ObjectiveRegular"
                onClick={() => setShowStatusModal(true)}
              >
                <Icon icon="solar:settings-outline" className="btn-icon" />
                Update Status
              </button> */}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== TABS ==================== */}
      <div className="tabs-container">
        <div className="tabs-nav">
          <button
            className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            <Icon icon="solar:user-outline" className="tab-icon" />
            Personal Info
          </button>
          <button
            className={`tab-btn ${activeTab === 'job' ? 'active' : ''}`}
            onClick={() => setActiveTab('job')}
          >
            <Icon icon="solar:briefcase-outline" className="tab-icon" />
            Job Details
          </button>
          <button
            className={`tab-btn ${activeTab === 'education' ? 'active' : ''}`}
            onClick={() => setActiveTab('education')}
          >
            <Icon icon="solar:graduation-square-outline" className="tab-icon" />
            Education & Experience
          </button>
          <button
            className={`tab-btn ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <Icon icon="solar:folder-outline" className="tab-icon" />
            Documents
          </button>
        </div>

        {/* ==================== TAB CONTENT ==================== */}
        <div className="tab-content">
          {/* Personal Information Tab */}
          {activeTab === 'personal' && (
            <div className="info-section">
              <h3 className="section-title ObjectiveBold">Personal Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Full Name</label>
                  <span className="info-value ObjectiveRegular">{applicant.full_name}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Date of Birth</label>
                  <span className="info-value ObjectiveRegular">
                    {formatDate(applicant.dob)} (Age: {applicant.age})
                  </span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Gender</label>
                  <span className="info-value ObjectiveRegular">{applicant.gender}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Nationality</label>
                  <span className="info-value ObjectiveRegular">{applicant.nationality}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">ID/Passport Number</label>
                  <span className="info-value ObjectiveRegular">{applicant.id_number}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Phone Number</label>
                  <span className="info-value ObjectiveRegular">{applicant.phone}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Email Address</label>
                  <span className="info-value ObjectiveRegular">{applicant.email || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">District</label>
                  <span className="info-value ObjectiveRegular">{applicant.district || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Next of Kin</label>
                  <span className="info-value ObjectiveRegular">{applicant.next_of_kin || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Kin Contact</label>
                  <span className="info-value ObjectiveRegular">{applicant.kin_contact || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Kin Relationship</label>
                  <span className="info-value ObjectiveRegular">{applicant.relationship || 'N/A'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Job Details Tab */}
          {activeTab === 'job' && (
            <div className="info-section">
              <h3 className="section-title ObjectiveBold">Job Preference</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Position Applied For</label>
                  <span className="info-value ObjectiveRegular">{applicant.position || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Preferred Country</label>
                  <span className="info-value ObjectiveRegular">{applicant.country}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Available From</label>
                  <span className="info-value ObjectiveRegular">{formatDate(applicant.availability)}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Languages</label>
                  <span className="info-value ObjectiveRegular">{applicant.languages || 'N/A'}</span>
                </div>
              </div>

              <h3 className="section-title ObjectiveBold mt-4">Previous Work Experience</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Previous Job Title</label>
                  <span className="info-value ObjectiveRegular">{applicant.job_title || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Employer</label>
                  <span className="info-value ObjectiveRegular">{applicant.employer || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Duration</label>
                  <span className="info-value ObjectiveRegular">{applicant.duration || 'N/A'}</span>
                </div>
                <div className="info-item full-width">
                  <label className="info-label ObjectiveBold">Job Duties</label>
                  <span className="info-value ObjectiveRegular">{applicant.duties || 'N/A'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Education & Experience Tab */}
          {activeTab === 'education' && (
            <div className="info-section">
              <h3 className="section-title ObjectiveBold">Education & Training</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Education Level</label>
                  <span className="info-value ObjectiveRegular">{applicant.education_level || 'N/A'}</span>
                </div>
                <div className="info-item full-width">
                  <label className="info-label ObjectiveBold">Institutions & Years</label>
                  <span className="info-value ObjectiveRegular">{applicant.institutions || 'N/A'}</span>
                </div>
                <div className="info-item full-width">
                  <label className="info-label ObjectiveBold">Skills & Training</label>
                  <span className="info-value ObjectiveRegular">{applicant.skills || 'N/A'}</span>
                </div>
              </div>

              <h3 className="section-title ObjectiveBold mt-4">Declaration</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Declaration Accepted</label>
                  <span className={`declaration-badge ${applicant.declaration ? 'accepted' : 'not-accepted'}`}>
                    <Icon
                      icon={applicant.declaration ? "solar:check-circle-bold" : "solar:close-circle-bold"}
                      className="declaration-icon"
                    />
                    {applicant.declaration ? 'Accepted' : 'Not Accepted'}
                  </span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Signature</label>
                  <span className="info-value ObjectiveRegular">{applicant.signature || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label className="info-label ObjectiveBold">Declaration Date</label>
                  <span className="info-value ObjectiveRegular">{formatDate(applicant.declaration_date)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="info-section">
              <h3 className="section-title ObjectiveBold">Uploaded Documents</h3>
              <div className="documents-grid">
                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:document-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">ID/Passport Document</span>
                  </div>
                  {applicant.id_upload ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.id_upload, 'ID Document')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Document
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>

                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:graduation-square-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">Academic Certificates</span>
                  </div>
                  {applicant.academic_upload ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.academic_upload, 'Academic Certificates')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Document
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>

                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:camera-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">Passport Photo</span>
                  </div>
                  {applicant.photo_upload ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.photo_upload, 'Passport Photo')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Photo
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>

                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:folder-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">Proof of Ownership</span>
                  </div>
                  {applicant.proof_of_ownership ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.proof_of_ownership, 'Proof of Ownership')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Document
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>
                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:folder-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">Passport Bio Page</span>
                  </div>
                  {applicant.passport_bio_page ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.passport_bio_page, 'Passport Bio Page')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Document
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>
                <div className="document-item">
                  <div className="document-header">
                    <Icon icon="solar:folder-outline" className="document-icon" />
                    <span className="document-title ObjectiveBold">Other Documents</span>
                  </div>
                  {applicant.other_upload ? (
                    <button
                      className="document-btn view ObjectiveRegular"
                      onClick={() => handleDocumentDownload(applicant.other_upload, 'Other Documents')}
                    >
                      <Icon icon="solar:eye-outline" className="btn-icon" />
                      View Document
                    </button>
                  ) : (
                    <span className="document-status not-uploaded ObjectiveRegular">Not uploaded</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== APPLICATION META INFO ==================== */}
      <div className="meta-info-section">
        <h3 className="section-title ObjectiveBold">Application Information</h3>
        <div className="meta-grid">
          <div className="meta-item">
            <label className="meta-label ObjectiveBold">Application Number</label>
            <span className="meta-value ObjectiveRegular">{applicant.application_number}</span>
          </div>
          <div className="meta-item">
            <label className="meta-label ObjectiveBold">Submitted On</label>
            <span className="meta-value ObjectiveRegular">{formatDateTime(applicant.created_at)}</span>
          </div>
          <div className="meta-item">
            <label className="meta-label ObjectiveBold">Last Updated</label>
            <span className="meta-value ObjectiveRegular">{formatDateTime(applicant.updated_at)}</span>
          </div>
          <div className="meta-item">
            <label className="meta-label ObjectiveBold">Current Status</label>
            <span
              className="status-badge"
              style={{
                backgroundColor: `${getStatusColor(applicant.status)}20`,
                color: getStatusColor(applicant.status)
              }}
            >
              {formatStatus(applicant.status)}
            </span>
          </div>
        </div>

        {applicant.review_notes && (
          <div className="review-notes">
            <label className="meta-label ObjectiveBold">Review Notes</label>
            <div className="notes-content ObjectiveRegular">{applicant.review_notes}</div>
          </div>
        )}
      </div>

      {/* ==================== STATUS UPDATE MODAL ==================== */}
      {showStatusModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:settings-outline" className="modal-icon" />
                Update Application Status
              </h5>
              <button className="modal-close" onClick={() => setShowStatusModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <div className="current-status-info">
                <p className="ObjectiveRegular">
                  Current Status: <strong>{formatStatus(applicant.status)}</strong>
                </p>
              </div>

              <div className="status-options">
                <label className="form-label ObjectiveBold">Select New Status:</label>
                <div className="status-buttons">
                  {statusOptions.map(option => (
                    <button
                      key={option.value}
                      className={`status-option-btn ${applicant.status === option.value ? 'current' : ''}`}
                      style={{
                        backgroundColor: `${option.color}20`,
                        color: option.color,
                        border: `2px solid ${option.color}`
                      }}
                      onClick={() => handleStatusUpdate(option.value)}
                      disabled={updating || applicant.status === option.value}
                    >
                      {updating ? <CLoader size="small" /> : option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => setShowStatusModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== NOTES MODAL ==================== */}
      {showNotesModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h5 className="modal-title">
                <Icon icon="solar:document-text-outline" className="modal-icon" />
                Add Review Notes
              </h5>
              <button className="modal-close" onClick={() => setShowNotesModal(false)}>
                <Icon icon="solar:close-circle-outline" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label ObjectiveBold">Review Notes</label>
                <textarea
                  className="form-textarea ObjectiveRegular"
                  rows={5}
                  placeholder="Add your review notes here..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn secondary" onClick={() => setShowNotesModal(false)}>
                Cancel
              </button>
              <button
                className="modal-btn primary"
                onClick={() => {
                  setApplicant(prev => ({ ...prev, review_notes: reviewNotes }));
                  setShowNotesModal(false);
                }}
              >
                Save Notes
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

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          gap: 16px;
        }

        .loading-text {
          color: #6b7280;
          font-size: 16px;
        }

        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          text-align: center;
          gap: 16px;
        }

        .error-icon {
          font-size: 64px;
          color: #d1d5db;
        }

        .error-title {
          font-size: 24px;
          color: #374151;
          margin: 0;
        }

        .error-text {
          color: #6b7280;
          font-size: 16px;
          margin: 0;
        }

        .back-to-list-btn {
          padding: 12px 24px;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .back-to-list-btn:hover {
          background: var(--primary-dark);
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
          gap: 16px;
        }

        .back-btn {
          color: #6b7280;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .back-btn:hover {
          color: var(--primary);
        }

        .title-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .page-title {
          font-size: 28px;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .application-number {
          font-size: 14px;
          color: #6b7280;
        }

        .header-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
        }

        .status-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .current-status-badge {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }

        .completion-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 16px;
          font-size: 12px;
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
          font-size: 14px;
        }

        .action-buttons {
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
          background: var(--primary);
          color: white;
          border-color: var(--primary);
        }

        .btn-icon {
          font-size: 16px;
        }

        .tabs-container {
          background: var(--background);
          margin: 16px;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          border: 1px solid #f0f0f0;
          overflow: hidden;
        }

        .tabs-nav {
          display: flex;
          background: #f8fafc;
          border-bottom: 1px solid #e5e7eb;
        }

        .tab-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 16px 20px;
          background: none;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 14px;
          font-weight: 500;
          color: #6b7280;
        }

        .tab-btn:hover {
          background: #e2e8f0;
          color: var(--primary);
        }

        .tab-btn.active {
          background: var(--primary);
          color: white;
        }

        .tab-icon {
          font-size: 18px;
        }

        .tab-content {
          padding: 32px;
        }

        .info-section {
          margin-bottom: 32px;
        }

        .section-title {
          font-size: 20px;
          color: #1f2937;
          margin-bottom: 20px;
          padding-bottom: 8px;
          border-bottom: 2px solid #e5e7eb;
          text-align: start;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .info-item.full-width {
          grid-column: 1 / -1;
        }

        .info-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          text-align: start;
        }

        .info-value {
          font-size: 14px;
          color: #6b7280;
          word-wrap: break-word;
          text-align: start;
        }

        .declaration-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
          width: fit-content;
        }

        .declaration-badge.accepted {
          background: #dcfce7;
          color: #16a34a;
        }

        .declaration-badge.not-accepted {
          background: #fee2e2;
          color: #dc2626;
        }

        .declaration-icon {
          font-size: 14px;
        }

        .documents-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .document-item {
          padding: 20px;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          background: #f9fafb;
        }

        .document-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }

        .document-icon {
          font-size: 24px;
          color: var(--primary);
        }

        .document-title {
          font-size: 16px;
          color: #374151;
          text-align: start;
        }

        .document-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 14px;
        }

        .document-btn.view {
          background: var(--primary);
          color: white;
          border: 1px solid var(--primary);
        }

        .document-btn.view:hover {
          background: var(--primary-dark);
          color: var(--primary);
          transform: translateY(-1px);
        }

        .document-status {
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 14px;
        }

        .document-status.not-uploaded {
          background: #fee2e2;
          color: #dc2626;
        }

        .meta-info-section {
          background: var(--background);
          padding: 24px;
          margin: 16px;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
          border: 1px solid #f0f0f0;
        }

        .meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }

        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .meta-label {
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          text-align: start;
        }

        .meta-value {
          font-size: 14px;
          color: #6b7280;
          text-align: start;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
          width: fit-content;
        }

        .review-notes {
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }

        .notes-content {
          background: #f9fafb;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
          margin-top: 8px;
          white-space: pre-wrap;
          word-wrap: break-word;
          text-align: start;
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

        .current-status-info {
          margin-bottom: 20px;
          padding: 16px;
          background: #f9fafb;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .status-options {
          margin-bottom: 16px;
        }

        .status-buttons {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-top: 12px;
        }

        .status-option-btn {
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .status-option-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .status-option-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .status-option-btn.current {
          opacity: 0.5;
          cursor: not-allowed;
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

        .form-textarea {
          padding: 12px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          resize: vertical;
          transition: border-color 0.2s ease;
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

        .mt-4 {
          margin-top: 2rem;
        }

        @media (max-width: 768px) {
          .header-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }

          .status-section {
            justify-content: center;
          }

          .action-buttons {
            justify-content: center;
          }

          .tabs-nav {
            flex-direction: column;
          }

          .tab-content {
            padding: 20px;
          }

          .info-grid {
            grid-template-columns: 1fr;
          }

          .documents-grid {
            grid-template-columns: 1fr;
          }

          .meta-grid {
            grid-template-columns: 1fr;
          }

          .status-buttons {
            grid-template-columns: 1fr;
          }

          .modal-container {
            width: 95%;
            margin: 20px;
          }

          .page-title {
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  );
}