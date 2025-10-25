'use client';

import React, { useState, useContext } from 'react';
import { submitJobApplication } from '@/app/api';
import CameraCapture from '@/app/components/cameraCapture';
import { AuthContext } from '@/app/context_hooks/AuthContext';

const ApplicationPage = () => {
    const [formData, setFormData] = useState({
        position: '',
        full_name: '',
        phone: '',
        kin_contact: '',
        relationship: '',
        payment_status: '',
        id_type: '',
        age: ''
    });

    const [proofOfOwnership, setProofOfOwnership] = useState(null);
    const [passportBioPage, setPassportBioPage] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [currentCaptureType, setCurrentCaptureType] = useState(null);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const { user, logout } = useContext(AuthContext);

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

    const handleOpenCamera = (captureType) => {
        setCurrentCaptureType(captureType);
        setShowCamera(true);
    };

    const handleImageCapture = (imageData) => {
        if (currentCaptureType === 'proof_of_ownership') {
            setProofOfOwnership(imageData);
        } else if (currentCaptureType === 'passport_bio_page') {
            setPassportBioPage(imageData);
        }
        setShowCamera(false);
        setCurrentCaptureType(null);
    };

    const handleRemoveImage = (imageType) => {
        if (imageType === 'proof_of_ownership') {
            setProofOfOwnership(null);
        } else if (imageType === 'passport_bio_page') {
            setPassportBioPage(null);
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Required fields validation
        if (!formData.position || formData.position.trim() === '') {
            newErrors.position = 'Job category is required';
        }

        if (!formData.full_name || formData.full_name.trim() === '') {
            newErrors.full_name = 'Name is required';
        }

        if (!formData.phone || formData.phone.trim() === '') {
            newErrors.phone = 'Contact is required';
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

        if (!formData.relationship || formData.relationship.trim() === '') {
            newErrors.relationship = 'Relationship is required';
        }

        if (!formData.age || formData.age.trim() === '') {
            newErrors.age = 'Age is required';
        } else {
            // Age validation
            const ageNum = parseInt(formData.age);
            if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
                newErrors.age = 'Please enter a valid age (18-100)';
            }
        }

        if (!formData.payment_status || formData.payment_status.trim() === '') {
            newErrors.payment_status = 'Payment status is required';
        }

        if (!formData.id_type || formData.id_type.trim() === '') {
            newErrors.id_type = 'ID type is required';
        }

        // Photo validation
        if (!proofOfOwnership) {
            newErrors.proof_of_ownership = 'Please capture proof of ownership photo';
        }

        if (!passportBioPage) {
            newErrors.passport_bio_page = 'Please capture passport bio page photo';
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
            // Convert base64 images to files
            const files = {};

            if (proofOfOwnership) {
                const base64Data = proofOfOwnership.split(',')[1];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/jpeg' });
                files.proof_of_ownership = new File([blob], 'proof_of_ownership.jpg', { type: 'image/jpeg' });
            }

            if (passportBioPage) {
                const base64Data = passportBioPage.split(',')[1];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/jpeg' });
                files.passport_bio_page = new File([blob], 'passport_bio_page.jpg', { type: 'image/jpeg' });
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
                declaration_date: new Date().toISOString().split('T')[0],
                admin_added_by: user.id
            };

            console.log("data: ", submissionData)
            // return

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
            position: '',
            full_name: '',
            phone: '',
            kin_contact: '',
            relationship: ''
        });
        setProofOfOwnership(null);
        setPassportBioPage(null);
        setErrors({});
        // Redirect to home
        window.location.href = '/admin/application';
    };

    return (
        <div className="bg-light py-5 px-3">
            {/* Camera Modal */}
            {showCamera && (
                <CameraCapture
                    documentType={currentCaptureType}
                    onCapture={handleImageCapture}
                    onClose={() => {
                        setShowCamera(false);
                        setCurrentCaptureType(null);
                    }}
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
                        {/* <p>Thank you for your application. We will review your information and contact you soon.</p> */}
                        <button onClick={handleSuccessClose} className="success-btn">
                            Done
                        </button>
                    </div>
                </div>
            )}

            {/* Main Form */}
            <div className="page-container ">
                <div className="page-header">
                    <h1>Traveller KYC</h1>
                </div>

                <form onSubmit={handleSubmit} className="application-form">
                    {/* Job Category */}
                    <div className="form-group" id="position">
                        <label className="form-label">
                            Job category *
                        </label>
                        <select
                            id="position"
                            name="position"
                            className={`form-input ${errors.position ? 'error' : ''}`}
                            value={formData.position}
                            onChange={handleInputChange}
                        >
                            <option value="">Select job category</option>
                            <option value="Cleaner">Cleaner</option>
                            <option value="Bike Rider">Bike Rider</option>
                            <option value="Construction Worker">Construction Worker</option>
                            <option value="Kitchen Helper">Kitchen Helper</option>
                            <option value="Other">Other</option>
                        </select>
                        {errors.position && <div className="error-message">{errors.position}</div>}
                    </div>

                    {/* Name */}
                    <div className="form-group" id="full_name">
                        <label className="form-label">
                            Name *
                        </label>
                        <input
                            type="text"
                            id="full_name"
                            name="full_name"
                            className={`form-input ${errors.full_name ? 'error' : ''}`}
                            value={formData.full_name}
                            onChange={handleInputChange}
                            placeholder="Enter full name"
                        />
                        {errors.full_name && <div className="error-message">{errors.full_name}</div>}
                    </div>

                    {/* Contact */}
                    <div className="form-group" id="phone">
                        <label className="form-label">
                            Contact *
                        </label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            className={`form-input ${errors.phone ? 'error' : ''}`}
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="Enter phone number"
                        />
                        {errors.phone && <div className="error-message">{errors.phone}</div>}
                    </div>

                    {/* Next of kin Contact */}
                    <div className="form-group" id="kin_contact">
                        <label className="form-label">
                            Next of kin Contact *
                        </label>
                        <input
                            type="tel"
                            id="kin_contact"
                            name="kin_contact"
                            className={`form-input ${errors.kin_contact ? 'error' : ''}`}
                            value={formData.kin_contact}
                            onChange={handleInputChange}
                            placeholder="Enter next of kin contact"
                        />
                        {errors.kin_contact && <div className="error-message">{errors.kin_contact}</div>}
                    </div>

                    {/* Relationship */}
                    <div className="form-group" id="relationship">
                        <label className="form-label">
                            Relationship *
                        </label>
                        <input
                            type="text"
                            id="relationship"
                            name="relationship"
                            className={`form-input ${errors.relationship ? 'error' : ''}`}
                            value={formData.relationship}
                            onChange={handleInputChange}
                            placeholder="Enter relationship to next of kin"
                        />
                        {errors.relationship && <div className="error-message">{errors.relationship}</div>}
                    </div>

                    {/* Age */}
                    <div className="form-group" id="age">
                        <label className="form-label">
                            Age *
                        </label>
                        <input
                            type="number"
                            id="age"
                            name="age"
                            className={`form-input ${errors.age ? 'error' : ''}`}
                            value={formData.age}
                            onChange={handleInputChange}
                            placeholder="Enter your age"
                            min="18"
                            max="100"
                        />
                        {errors.age && <div className="error-message">{errors.age}</div>}
                    </div>

                    {/* Payment Status */}
                    <div className="form-group" id="payment_status">
                        <label className="form-label">
                            Payment Status *
                        </label>
                        <div className="radio-group">
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    name="payment_status"
                                    value="Will Pay"
                                    checked={formData.payment_status === 'Will Pay'}
                                    onChange={handleInputChange}
                                />
                                <span>Will Pay</span>
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    name="payment_status"
                                    value="Full Amount"
                                    checked={formData.payment_status === 'Full Amount'}
                                    onChange={handleInputChange}
                                />
                                <span>Paid Full Amount</span>
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    name="payment_status"
                                    value="Part Payment"
                                    checked={formData.payment_status === 'Part Payment'}
                                    onChange={handleInputChange}
                                />
                                <span>Part Payment</span>
                            </label>
                            <label className="radio-label">
                                <input
                                    type="radio"
                                    name="payment_status"
                                    value="No Money"
                                    checked={formData.payment_status === 'No Money'}
                                    onChange={handleInputChange}
                                />
                                <span>No Money</span>
                            </label>
                        </div>
                        {errors.payment_status && <div className="error-message">{errors.payment_status}</div>}
                    </div>

                    {/* ID Type */}
                    <div className="form-group" id="id_type">
                        <label className="form-label">
                            ID Type *
                        </label>
                        <select
                            id="id_type"
                            name="id_type"
                            className={`form-input ${errors.id_type ? 'error' : ''}`}
                            value={formData.id_type}
                            onChange={handleInputChange}
                        >
                            <option value="">Select ID Type</option>
                            <option value="No ID">No ID</option>
                            <option value="National ID">National ID</option>
                            <option value="Passport">Passport</option>
                        </select>
                        {errors.id_type && <div className="error-message">{errors.id_type}</div>}
                    </div>

                    {/* Proof of ownership */}
                    <div className="form-group" id="proof_of_ownership">
                        <label className="form-label">
                            Proof of ownership *
                        </label>

                        <div className="photo-section">
                            {proofOfOwnership ? (
                                <div className="photo-preview">
                                    <img src={proofOfOwnership} alt="Proof of ownership" />
                                    <div className="photo-overlay">
                                        <div className="overlay-content">
                                            <button
                                                type="button"
                                                onClick={() => handleOpenCamera('proof_of_ownership')}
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
                                                onClick={() => handleRemoveImage('proof_of_ownership')}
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
                                    <button
                                        type="button"
                                        onClick={() => handleOpenCamera('proof_of_ownership')}
                                        className="capture-btn"
                                    >
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        <span>Capture Photo</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        {errors.proof_of_ownership && <div className="error-message">{errors.proof_of_ownership}</div>}
                    </div>

                    {/* Passport Bio page */}
                    <div className="form-group" id="passport_bio_page">
                        <label className="form-label">
                            Passport Bio page *
                        </label>
                        <div className="photo-section">
                            {passportBioPage ? (
                                <div className="photo-preview">
                                    <img src={passportBioPage} alt="Passport bio page" />
                                    <div className="photo-overlay">
                                        <div className="overlay-content">
                                            <button
                                                type="button"
                                                onClick={() => handleOpenCamera('passport_bio_page')}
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
                                                onClick={() => handleRemoveImage('passport_bio_page')}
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
                                    <button
                                        type="button"
                                        onClick={() => handleOpenCamera('passport_bio_page')}
                                        className="capture-btn"
                                    >
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        <span>Capture Photo</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        {errors.passport_bio_page && <div className="error-message">{errors.passport_bio_page}</div>}
                    </div>

                    {/* Form Footer */}
                    <div className="form-footer">
                        <button type="button" className="cancel-btn" onClick={() => window.history.back()}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                            Cancel
                        </button>
                        <button type="submit" className="submit-btn" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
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

        </div>
    );
};

export default ApplicationPage;