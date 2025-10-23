'use client';

import React, { useState, useRef, useEffect } from 'react';
import { submitJobApplication } from '@/app/api';
import ProfilePictureCapture from '@/app/components/profilePictureCapture';
import CameraCapture from '@/app/components/cameraCapture';

const ApplicationPage = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        dob: '',
        gender: 'Male',
        nationality: '',
        id_number: '',
        phone: '',
        email: '',
        district: '',
        next_of_kin: '',
        kin_contact: '',
        position: '',
        country: 'UAE',
        availability: '',
        education_level: '',
        institutions: '',
        skills: '',
        job_title: '',
        employer: '',
        duration: '',
        duties: '',
        languages: '',
        declaration: false,
        signature: '',
        declaration_date: ''
    });

    const [capturedImages, setCapturedImages] = useState({
        profile_picture: null,
        id_front: null,
        id_back: null,
        passport: null,
        additional_doc: null
    });

    const [showCamera, setShowCamera] = useState(null); // 'profile', 'id_front', 'id_back', 'passport', 'additional'
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleImageCapture = (type, imageData) => {
        setCapturedImages(prev => ({
            ...prev,
            [type]: imageData
        }));
        setShowCamera(null);
    };

    const handleRemoveImage = (type) => {
        setCapturedImages(prev => ({
            ...prev,
            [type]: null
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        const requiredFields = [
            { field: 'full_name', message: 'Full name is required' },
            { field: 'dob', message: 'Date of birth is required' },
            { field: 'nationality', message: 'Nationality is required' },
            { field: 'id_number', message: 'ID/Passport number is required' },
            { field: 'phone', message: 'Phone number is required' }
        ];

        requiredFields.forEach(({ field, message }) => {
            if (!formData[field] || formData[field].trim() === '') {
                newErrors[field] = message;
            }
        });

        // Email validation
        if (formData.email && formData.email.trim() !== '') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                newErrors.email = 'Please enter a valid email address';
            }
        }

        // Phone validation
        if (formData.phone) {
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
            if (!phoneRegex.test(formData.phone)) {
                newErrors.phone = 'Please enter a valid phone number';
            }
        }

        // Age validation
        if (formData.dob) {
            const today = new Date();
            const birthDate = new Date(formData.dob);
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age < 18) {
                newErrors.dob = 'You must be at least 18 years old';
            }
        }

        // Document validation
        if (!capturedImages.profile_picture) {
            newErrors.profile_picture = 'Profile picture is required';
        }

        if (!capturedImages.id_front && !capturedImages.passport) {
            newErrors.documents = 'Please provide either ID card or Passport';
        }

        // Declaration validation
        if (!formData.declaration) {
            newErrors.declaration = 'You must accept the declaration';
        }

        if (!formData.signature || formData.signature.trim() === '') {
            newErrors.signature = 'Signature is required';
        }

        if (!formData.declaration_date) {
            newErrors.declaration_date = 'Declaration date is required';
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

            Object.keys(capturedImages).forEach(key => {
                if (capturedImages[key]) {
                    const base64Data = capturedImages[key].split(',')[1];
                    const byteCharacters = atob(base64Data);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) {
                        byteNumbers[i] = byteCharacters.charCodeAt(i);
                    }
                    const byteArray = new Uint8Array(byteNumbers);
                    const blob = new Blob([byteArray], { type: 'image/jpeg' });
                    files[key] = new File([blob], `${key}.jpg`, { type: 'image/jpeg' });
                }
            });

            const result = await submitJobApplication(formData, files);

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
        window.location.href = '/';
    };

    return (
        <div className="application-page">
            {/* Camera Modals */}
            {showCamera === 'profile' && (
                <ProfilePictureCapture
                    onCapture={(image) => handleImageCapture('profile_picture', image)}
                    onClose={() => setShowCamera(null)}
                />
            )}

            {showCamera && showCamera !== 'profile' && (
                <CameraCapture
                    documentType={showCamera}
                    onCapture={(image) => handleImageCapture(showCamera, image)}
                    onClose={() => setShowCamera(null)}
                />
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className="success-modal">
                    <div className="success-content">
                        <div className="success-icon">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>
                        </div>
                        <h3>Application Submitted Successfully!</h3>
                        <p>Thank you for your application. We will review your information and contact you soon.</p>
                        <button onClick={handleSuccessClose} className="success-btn">
                            Ok, No problem
                        </button>
                    </div>
                </div>
            )}

            {/* Main Form */}
            <div className="page-container">
                <div className="page-header">
                    <h1>Traveller Application Form</h1>
                    <p>Please fill out all required fields accurately</p>
                </div>

                <form onSubmit={handleSubmit} className="application-form">
                    {/* Profile Picture Section */}
                    <div className="form-section">
                        <h3 className="section-title">Profile Picture *</h3>
                        <div className="profile-picture-section">
                            {capturedImages.profile_picture ? (
                                <div className="captured-image-container">
                                    <img
                                        src={capturedImages.profile_picture}
                                        alt="Profile"
                                        className="captured-profile-image"
                                    />
                                    <div className="image-actions">
                                        <button
                                            type="button"
                                            onClick={() => setShowCamera('profile')}
                                            className="retake-btn"
                                        >
                                            Retake
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage('profile_picture')}
                                            className="remove-btn"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="capture-placeholder">
                                    <div className="placeholder-icon">
                                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    </div>
                                    <p>No profile picture captured</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera('profile')}
                                        className="capture-btn"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture Profile Picture
                                    </button>
                                </div>
                            )}
                            {errors.profile_picture && (
                                <span className="error-message">{errors.profile_picture}</span>
                            )}
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="form-section">
                        <h3 className="section-title">Personal Information</h3>
                        <div className="form-grid">
                            <div className="form-group">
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

                            <div className="form-group">
                                <label htmlFor="dob">Date of Birth *</label>
                                <input
                                    type="date"
                                    id="dob"
                                    name="dob"
                                    value={formData.dob}
                                    onChange={handleInputChange}
                                    className={errors.dob ? 'error' : ''}
                                />
                                {errors.dob && <span className="error-message">{errors.dob}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="gender">Gender *</label>
                                <select
                                    id="gender"
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="nationality">Nationality *</label>
                                <input
                                    type="text"
                                    id="nationality"
                                    name="nationality"
                                    value={formData.nationality}
                                    onChange={handleInputChange}
                                    className={errors.nationality ? 'error' : ''}
                                    placeholder="Enter your nationality"
                                />
                                {errors.nationality && <span className="error-message">{errors.nationality}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="id_number">ID/Passport Number *</label>
                                <input
                                    type="text"
                                    id="id_number"
                                    name="id_number"
                                    value={formData.id_number}
                                    onChange={handleInputChange}
                                    className={errors.id_number ? 'error' : ''}
                                    placeholder="Enter your ID or Passport number"
                                />
                                {errors.id_number && <span className="error-message">{errors.id_number}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Phone Number *</label>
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
                                <label htmlFor="email">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className={errors.email ? 'error' : ''}
                                    placeholder="your.email@example.com"
                                />
                                {errors.email && <span className="error-message">{errors.email}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="district">District/City</label>
                                <input
                                    type="text"
                                    id="district"
                                    name="district"
                                    value={formData.district}
                                    onChange={handleInputChange}
                                    placeholder="Enter your district or city"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Documents Section */}
                    <div className="form-section" id="documents">
                        <h3 className="section-title">Identity Documents</h3>
                        <p className="section-description">
                            Please capture clear images of your identity documents. Ensure all text is readable and the entire document is visible.
                        </p>

                        <div className="documents-grid">
                            {/* ID Front */}
                            <div className="document-capture">
                                <label>National ID (Front)</label>
                                {capturedImages.id_front ? (
                                    <div className="document-preview">
                                        <img src={capturedImages.id_front} alt="ID Front" />
                                        <div className="document-actions">
                                            <button
                                                type="button"
                                                onClick={() => setShowCamera('id_front')}
                                                className="retake-btn-small"
                                            >
                                                Retake
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage('id_front')}
                                                className="remove-btn-small"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera('id_front')}
                                        className="document-capture-btn"
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture ID Front
                                    </button>
                                )}
                            </div>

                            {/* ID Back */}
                            <div className="document-capture">
                                <label>National ID (Back)</label>
                                {capturedImages.id_back ? (
                                    <div className="document-preview">
                                        <img src={capturedImages.id_back} alt="ID Back" />
                                        <div className="document-actions">
                                            <button
                                                type="button"
                                                onClick={() => setShowCamera('id_back')}
                                                className="retake-btn-small"
                                            >
                                                Retake
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage('id_back')}
                                                className="remove-btn-small"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera('id_back')}
                                        className="document-capture-btn"
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture ID Back
                                    </button>
                                )}
                            </div>

                            {/* Passport */}
                            <div className="document-capture">
                                <label>Passport (Bio Page)</label>
                                {capturedImages.passport ? (
                                    <div className="document-preview">
                                        <img src={capturedImages.passport} alt="Passport" />
                                        <div className="document-actions">
                                            <button
                                                type="button"
                                                onClick={() => setShowCamera('passport')}
                                                className="retake-btn-small"
                                            >
                                                Retake
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage('passport')}
                                                className="remove-btn-small"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera('passport')}
                                        className="document-capture-btn"
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture Passport
                                    </button>
                                )}
                            </div>

                            {/* Additional Document */}
                            <div className="document-capture">
                                <label>Additional Document (Optional)</label>
                                {capturedImages.additional_doc ? (
                                    <div className="document-preview">
                                        <img src={capturedImages.additional_doc} alt="Additional Document" />
                                        <div className="document-actions">
                                            <button
                                                type="button"
                                                onClick={() => setShowCamera('additional_doc')}
                                                className="retake-btn-small"
                                            >
                                                Retake
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveImage('additional_doc')}
                                                className="remove-btn-small"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowCamera('additional_doc')}
                                        className="document-capture-btn"
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                            <circle cx="12" cy="13" r="4" />
                                        </svg>
                                        Capture Document
                                    </button>
                                )}
                            </div>
                        </div>

                        {errors.documents && (
                            <span className="error-message">{errors.documents}</span>
                        )}
                    </div>

                    {/* Next of Kin Information */}
                    <div className="form-section">
                        <h3 className="section-title">Next of Kin Information</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="next_of_kin">Next of Kin Name</label>
                                <input
                                    type="text"
                                    id="next_of_kin"
                                    name="next_of_kin"
                                    value={formData.next_of_kin}
                                    onChange={handleInputChange}
                                    placeholder="Enter next of kin's name"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="kin_contact">Next of Kin Contact</label>
                                <input
                                    type="tel"
                                    id="kin_contact"
                                    name="kin_contact"
                                    value={formData.kin_contact}
                                    onChange={handleInputChange}
                                    placeholder="+256 700 000000"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Position Applied For */}
                    <div className="form-section">
                        <h3 className="section-title">Employment Details</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="position">Position Applied For</label>
                                <input
                                    type="text"
                                    id="position"
                                    name="position"
                                    value={formData.position}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Driver, Maid, Caregiver"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="country">Preferred Country</label>
                                <select
                                    id="country"
                                    name="country"
                                    value={formData.country}
                                    onChange={handleInputChange}
                                >
                                    <option value="UAE">UAE</option>
                                    <option value="Saudi Arabia">Saudi Arabia</option>
                                    <option value="Qatar">Qatar</option>
                                    <option value="Kuwait">Kuwait</option>
                                    <option value="Oman">Oman</option>
                                    <option value="Bahrain">Bahrain</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="availability">Availability</label>
                                <input
                                    type="date"
                                    id="availability"
                                    name="availability"
                                    value={formData.availability}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Educational Background */}
                    <div className="form-section">
                        <h3 className="section-title">Educational Background</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="education_level">Highest Education Level</label>
                                <select
                                    id="education_level"
                                    name="education_level"
                                    value={formData.education_level}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select education level</option>
                                    <option value="Primary">Primary</option>
                                    <option value="O-Level">O-Level</option>
                                    <option value="A-Level">A-Level</option>
                                    <option value="Certificate">Certificate</option>
                                    <option value="Diploma">Diploma</option>
                                    <option value="Degree">Degree</option>
                                    <option value="Masters">Masters</option>
                                </select>
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="institutions">Institutions Attended</label>
                                <textarea
                                    id="institutions"
                                    name="institutions"
                                    value={formData.institutions}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="List the schools/institutions you attended"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="skills">Skills & Certifications</label>
                                <textarea
                                    id="skills"
                                    name="skills"
                                    value={formData.skills}
                                    onChange={handleInputChange}
                                    rows="3"
                                    placeholder="List your relevant skills and certifications"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Work Experience */}
                    <div className="form-section">
                        <h3 className="section-title">Work Experience</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="job_title">Previous Job Title</label>
                                <input
                                    type="text"
                                    id="job_title"
                                    name="job_title"
                                    value={formData.job_title}
                                    onChange={handleInputChange}
                                    placeholder="Your previous position"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="employer">Employer Name</label>
                                <input
                                    type="text"
                                    id="employer"
                                    name="employer"
                                    value={formData.employer}
                                    onChange={handleInputChange}
                                    placeholder="Company or employer name"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="duration">Duration</label>
                                <input
                                    type="text"
                                    id="duration"
                                    name="duration"
                                    value={formData.duration}
                                    onChange={handleInputChange}
                                    placeholder="e.g., 2 years"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label htmlFor="duties">Job Duties & Responsibilities</label>
                                <textarea
                                    id="duties"
                                    name="duties"
                                    value={formData.duties}
                                    onChange={handleInputChange}
                                    rows="4"
                                    placeholder="Describe your main responsibilities"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Languages */}
                    <div className="form-section">
                        <h3 className="section-title">Language Proficiency</h3>
                        <div className="form-group">
                            <label htmlFor="languages">Languages Spoken</label>
                            <textarea
                                id="languages"
                                name="languages"
                                value={formData.languages}
                                onChange={handleInputChange}
                                rows="2"
                                placeholder="List languages and proficiency levels (e.g., English - Fluent, Arabic - Basic)"
                            />
                        </div>
                    </div>

                    {/* Declaration */}
                    <div className="form-section">
                        <h3 className="section-title">Declaration</h3>
                        <div className="declaration-box">
                            <p>
                                I hereby declare that the information provided in this application is true and accurate to the best of my knowledge.
                                I understand that any false information may result in the rejection of my application or termination of employment.
                            </p>

                            <div className="form-group">
                                <label className={`checkbox-label ${errors.declaration ? 'error' : ''}`}>
                                    <input
                                        type="checkbox"
                                        name="declaration"
                                        checked={formData.declaration}
                                        onChange={handleInputChange}
                                    />
                                    I accept the declaration above *
                                </label>
                                {errors.declaration && <span className="error-message">{errors.declaration}</span>}
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label htmlFor="signature">Digital Signature *</label>
                                    <input
                                        type="text"
                                        id="signature"
                                        name="signature"
                                        value={formData.signature}
                                        onChange={handleInputChange}
                                        className={errors.signature ? 'error' : ''}
                                        placeholder="Type your full name as signature"
                                    />
                                    {errors.signature && <span className="error-message">{errors.signature}</span>}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="declaration_date">Date *</label>
                                    <input
                                        type="date"
                                        id="declaration_date"
                                        name="declaration_date"
                                        value={formData.declaration_date}
                                        onChange={handleInputChange}
                                        className={errors.declaration_date ? 'error' : ''}
                                    />
                                    {errors.declaration_date && <span className="error-message">{errors.declaration_date}</span>}
                                </div>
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
                            {isSubmitting ? 'Submitting...' : 'Submit Application'}
                        </button>
                    </div>
                </form>
            </div>

            <style jsx>{`
                
            `}</style>
        </div>
    );
};

export default ApplicationPage;