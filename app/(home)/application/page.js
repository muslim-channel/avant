'use client';

import React, { useState } from 'react';
import { submitJobApplication } from '@/app/api';
import CameraCapture from '@/app/components/cameraCapture';

const ApplicationPage = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        position: '',
        phone: '',
        kin_contact: ''
    });

    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleImageCapture = (imageData) => {
        setCapturedPhoto(imageData);
        setShowCamera(false);
    };

    const handleRemoveImage = () => {
        setCapturedPhoto(null);
    };

    const validateForm = () => {
        const newErrors = {};

        // Required fields validation
        if (!formData.full_name || formData.full_name.trim() === '') {
            newErrors.full_name = 'Full name is required';
        }

        if (!formData.position || formData.position.trim() === '') {
            newErrors.position = 'Position is required';
        }

        if (!formData.phone || formData.phone.trim() === '') {
            newErrors.phone = 'Phone number is required';
        } else {
            // Phone validation
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
            if (!phoneRegex.test(formData.phone)) {
                newErrors.phone = 'Please enter a valid phone number';
            }
        }

        if (!formData.kin_contact || formData.kin_contact.trim() === '') {
            newErrors.kin_contact = 'Next of kin contact is required';
        } else {
            // Kin contact validation
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
            if (!phoneRegex.test(formData.kin_contact)) {
                newErrors.kin_contact = 'Please enter a valid phone number';
            }
        }

        // Photo validation
        if (!capturedPhoto) {
            newErrors.other_upload = 'Please capture a photo';
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formErrors = validateForm();
        setErrors(formErrors);

        if (Object.keys(formErrors).length > 0) {
            const firstErrorField = Object.keys(formErrors)[0];
            const errorElement = document.getElementById(firstErrorField);
            if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                errorElement.focus();
            }
            return;
        }

        setIsSubmitting(true);

        try {
            // Convert base64 image to file
            const files = {};

            if (capturedPhoto) {
                const base64Data = capturedPhoto.split(',')[1];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/jpeg' });
                files.other_upload = new File([blob], 'other_upload.jpg', { type: 'image/jpeg' });
            }

            // Add default values for backend required fields
            const submissionData = {
                ...formData,
                dob: '2000-01-01',
                nationality: 'Ugandan',
                id_number: 'N/A',
                country: 'Uganda',
                declaration: true,
                registra: "ezvisa",
                signature: formData.full_name,
                declaration_date: new Date().toISOString().split('T')[0]
            };

            const result = await submitJobApplication(submissionData, files);

            if (result.success) {
                console.log('Application submitted successfully:', result.data);
                setShowSuccess(true);
            } else {
                console.error('Submission failed:', result.error);
                alert(result.error || 'Submission failed. Please try again.');
            }

        } catch (error) {
            console.error('Submission failed:', error);
            alert('Submission failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSuccessClose = () => {
        setShowSuccess(false);
        // Reset form
        setFormData({
            full_name: '',
            position: '',
            phone: '',
            kin_contact: ''
        });
        setCapturedPhoto(null);
        setErrors({});
        // Redirect to home
        window.location.href = '/';
    };

    return (
        <div className="bg-light py-5">
            <div className='cFlex'>
                <div className="bg-white p-3 rounded mb-5">
                    <img src="/images/logo.jpg" height={100} className="" alt="" />
                </div>
            </div>
            {/* Camera Modal */}
            {showCamera && (
                <CameraCapture
                    documentType="other_upload"
                    onCapture={handleImageCapture}
                    onClose={() => setShowCamera(false)}
                />
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className="success-modal">
                    <div className="success-overlay" onClick={handleSuccessClose}></div>
                    <div className="success-content">
                        <div className="success-icon">
                            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>
                        </div>
                        <h3>Application Submitted Successfully!</h3>
                        <p>Thank you for your application. We will review your information and contact you soon.</p>
                        <button onClick={handleSuccessClose} className="success-btn">
                            Done
                        </button>
                    </div>
                </div>
            )}

            {/* Main Form */}
            <div className="page-container ">
                <div className="page-header">
                    <h1>Job Application Form</h1>
                </div>

                <form onSubmit={handleSubmit} className="application-form">
                    {/* Photo Capture Section */}
                    <div className="form-section">
                        <h3 className="section-title">📷 Upload Photo *</h3>
                        <p className="section-description">
                            Capture a clear photo of yourself or your document
                        </p>

                        <div className="photo-section" id="other_upload">
                            {capturedPhoto ? (
                                <div className="photo-preview">
                                    <img src={capturedPhoto} alt="Captured photo" />
                                    <div className="photo-overlay">
                                        <div className="overlay-content">
                                            <button
                                                type="button"
                                                onClick={() => setShowCamera(true)}
                                                className="overlay-btn retake-btn"
                                            >
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <polyline points="1 4 1 10 7 10" />
                                                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                                                </svg>
                                                Retake
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleRemoveImage}
                                                className="overlay-btn remove-btn"
                                            >
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <polyline points="3 6 5 6 21 6" />
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                </svg>
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="photo-placeholder">
                                    <div className="placeholder-icon">
                                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                    </div>
                                    <p>No photo captured yet</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera(true)}
                                        className="capture-btn"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture Photo
                                    </button>
                                </div>
                            )}
                            {errors.other_upload && (
                                <span className="error-message">{errors.other_upload}</span>
                            )}
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="form-section">
                        <h3 className="section-title">👤 Personal Information</h3>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label htmlFor="full_name">Full Name *</label>
                                <input
                                    type="text"
                                    id="full_name"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleInputChange}
                                    className={errors.full_name ? 'error' : ''}
                                    placeholder="Enter your full name"
                                />
                                {errors.full_name && <span className="error-message">{errors.full_name}</span>}
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="position">Position Applied For *</label>
                                <select
                                    id="position"
                                    name="position"
                                    value={formData.position}
                                    onChange={handleInputChange}
                                    className={errors.position ? 'error' : ''}
                                >
                                    <option value="">Select a position</option>
                                    <option value="Cleaner">Cleaner</option>
                                    <option value="Bike Rider">Bike Rider</option>
                                    <option value="Construction">Construction</option>
                                </select>
                                {errors.position && <span className="error-message">{errors.position}</span>}
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="form-section">
                        <h3 className="section-title">📞 Contact Information</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="phone">Your Phone Number *</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className={errors.phone ? 'error' : ''}
                                    placeholder="+256 700 000000"
                                />
                                {errors.phone && <span className="error-message">{errors.phone}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="kin_contact">Next of Kin Contact *</label>
                                <input
                                    type="tel"
                                    id="kin_contact"
                                    name="kin_contact"
                                    value={formData.kin_contact}
                                    onChange={handleInputChange}
                                    className={errors.kin_contact ? 'error' : ''}
                                    placeholder="+256 700 000000"
                                />
                                {errors.kin_contact && <span className="error-message">{errors.kin_contact}</span>}
                            </div>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="form-footer">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="cancel-btn"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                    </svg>
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                        <polyline points="22 4 12 14.01 9 11.01" />
                                    </svg>
                                    Submit Application
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            <style jsx>{`
                * {
                    box-sizing: border-box;
                }

                .application-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 20px;
                }

                .page-container {
                    max-width: 700px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                    overflow: hidden;
                }

                .page-header {
                    background: linear-gradient(135deg, #1375ba 0%, #0f5f99 100%);
                    color: white;
                    padding: 40px 32px;
                    text-align: center;
                }

                .page-header h1 {
                    margin: 0 0 8px 0;
                    font-size: 32px;
                    font-weight: 700;
                }

                .page-header p {
                    margin: 0;
                    opacity: 0.95;
                    font-size: 16px;
                }

                .application-form {
                    padding: 40px 32px;
                }

                .form-section {
                    margin-bottom: 40px;
                }

                .section-title {
                    color: #1f2937;
                    font-size: 20px;
                    font-weight: 600;
                    margin: 0 0 8px 0;
                }

                .section-description {
                    color: #6b7280;
                    font-size: 14px;
                    margin-bottom: 20px;
                    line-height: 1.5;
                }

                /* Photo Section */
                .photo-section {
                    margin-top: 20px;
                }

                .photo-placeholder {
                    background: #f9fafb;
                    border: 3px dashed #d1d5db;
                    border-radius: 16px;
                    padding: 60px 40px;
                    text-align: center;
                    transition: all 0.3s;
                }

                .photo-placeholder:hover {
                    border-color: #1375ba;
                    background: #f0f9ff;
                }

                .placeholder-icon {
                    color: #9ca3af;
                    margin-bottom: 20px;
                    display: flex;
                    justify-content: center;
                }

                .photo-placeholder p {
                    color: #6b7280;
                    margin: 0 0 24px 0;
                    font-size: 15px;
                }

                .capture-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 14px 32px;
                    background: linear-gradient(135deg, #1375ba 0%, #0f5f99 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 15px;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .capture-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(19, 117, 186, 0.4);
                }

                .photo-preview {
                    position: relative;
                    border-radius: 16px;
                    overflow: hidden;
                    border: 3px solid #10b981;
                    background: black;
                }

                .photo-preview img {
                    width: 100%;
                    height: 400px;
                    object-fit: cover;
                    display: block;
                }

                .photo-overlay {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    background: linear-gradient(to top, rgba(0,0,0,0.9), transparent);
                    padding: 30px 20px 20px;
                    opacity: 0;
                    transition: opacity 0.3s;
                }

                .photo-preview:hover .photo-overlay {
                    opacity: 1;
                }

                .overlay-content {
                    display: flex;
                    gap: 12px;
                    justify-content: center;
                }

                .overlay-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 12px 24px;
                    border-radius: 8px;
                    font-weight: 500;
                    font-size: 14px;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: none;
                }

                .retake-btn {
                    background: #1375ba;
                    color: white;
                }

                .retake-btn:hover {
                    background: #0f5f99;
                    transform: translateY(-2px);
                }

                .remove-btn {
                    background: #ef4444;
                    color: white;
                }

                .remove-btn:hover {
                    background: #dc2626;
                    transform: translateY(-2px);
                }

                /* Form Grid */
                .form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 24px;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                }

                .form-group.full-width {
                    grid-column: 1 / -1;
                }

                .form-group label {
                    color: #374151;
                    font-weight: 600;
                    margin-bottom: 10px;
                    font-size: 14px;
                }

                .form-group input,
                .form-group select {
                    padding: 14px 16px;
                    border: 2px solid #e5e7eb;
                    border-radius: 10px;
                    font-size: 15px;
                    transition: all 0.2s;
                    font-family: inherit;
                    background: white;
                }

                .form-group input:focus,
                .form-group select:focus {
                    outline: none;
                    border-color: #1375ba;
                    box-shadow: 0 0 0 4px rgba(19, 117, 186, 0.1);
                }

                .form-group input.error,
                .form-group select.error {
                    border-color: #ef4444;
                }

                .form-group input.error:focus,
                .form-group select.error:focus {
                    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
                }

                .error-message {
                    color: #ef4444;
                    font-size: 13px;
                    margin-top: 6px;
                    font-weight: 500;
                }

                /* Form Footer */
                .form-footer {
                    display: flex;
                    gap: 16px;
                    margin-top: 40px;
                    padding-top: 32px;
                    border-top: 2px solid #f3f4f6;
                }

                .cancel-btn,
                .submit-btn {
                    flex: 1;
                    padding: 16px 32px;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 15px;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    border: none;
                }

                .cancel-btn {
                    background: white;
                    border: 2px solid #d1d5db;
                    color: #6b7280;
                }

                .cancel-btn:hover {
                    background: #f9fafb;
                    border-color: #9ca3af;
                    transform: translateY(-2px);
                }

                .submit-btn {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                }

                .submit-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
                }

                .submit-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                    transform: none;
                }

                .spinner {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from {
                        transform: rotate(0deg);
                    }
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* Success Modal */
                .success-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 1000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }

                .success-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.8);
                    backdrop-filter: blur(4px);
                }

                .success-content {
                    position: relative;
                    background: white;
                    padding: 50px 40px;
                    border-radius: 20px;
                    text-align: center;
                    max-width: 450px;
                    width: 100%;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
                    animation: slideUp 0.4s ease-out;
                }

                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .success-icon {
                    color: #10b981;
                    margin-bottom: 24px;
                    animation: scaleIn 0.5s ease-out 0.2s backwards;
                }

                @keyframes scaleIn {
                    from {
                        transform: scale(0);
                    }
                    to {
                        transform: scale(1);
                    }
                }

                .success-content h3 {
                    color: #1f2937;
                    margin: 0 0 16px 0;
                    font-size: 26px;
                    font-weight: 700;
                }

                .success-content p {
                    color: #6b7280;
                    margin: 0 0 32px 0;
                    line-height: 1.6;
                    font-size: 15px;
                }

                .success-btn {
                    padding: 16px 48px;
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .success-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
                }

                /* Responsive Design */
                @media (max-width: 768px) {
                    .application-page {
                        padding: 10px;
                    }

                    .page-header {
                        padding: 30px 24px;
                    }

                    .page-header h1 {
                        font-size: 26px;
                    }

                    .application-form {
                        padding: 30px 24px;
                    }

                    .form-grid {
                        grid-template-columns: 1fr;
                    }

                    .form-footer {
                        flex-direction: column;
                    }

                    .photo-preview img {
                        height: 300px;
                    }

                    .photo-placeholder {
                        padding: 40px 24px;
                    }

                    .success-content {
                        padding: 40px 30px;
                    }

                    .success-content h3 {
                        font-size: 22px;
                    }
                }

                @media (max-width: 480px) {
                    .page-header h1 {
                        font-size: 22px;
                    }

                    .page-header p {
                        font-size: 14px;
                    }

                    .application-form {
                        padding: 24px 20px;
                    }

                    .section-title {
                        font-size: 18px;
                    }

                    .photo-preview img {
                        height: 250px;
                    }
                }
            `}</style>
        </div>
    );
};

export default ApplicationPage;