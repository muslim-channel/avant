'use client';

import React, { useState } from 'react';
import { submitJobApplication } from '../api';

const JobApplicationModal = ({ isOpen, onClose }) => {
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

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Required fields validation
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

        // Email validation (if provided)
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

        // Date of birth validation (must be at least 18 years old)
        if (formData.dob) {
            const today = new Date();
            const birthDate = new Date(formData.dob);
            var age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            if (age < 18) {
                newErrors.dob = 'You must be at least 18 years old';
            }
        }

        // Declaration validation
        if (!formData.declaration) {
            newErrors.declaration = 'You must accept the declaration';
        }

        // Signature validation
        if (!formData.signature || formData.signature.trim() === '') {
            newErrors.signature = 'Signature is required';
        }

        // Declaration date validation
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
            // Scroll to first error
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
            // Import the API function
            // const { submitJobApplication } = await import('./api.js');

            // Extract files from form
            const formElement = document.querySelector('.application-form');
            const files = {};

            // Get file inputs
            const fileInputs = formElement.querySelectorAll('input[type="file"]');
            fileInputs.forEach(input => {
                if (input.files && input.files.length > 0) {
                    files[input.name] = input.files[0];
                }
            });

            var updatedFormData = {
                ...formData,
                phone_number: formData.phone,
            }

            // Submit the application
            var result = await submitJobApplication(formData, files);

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
        onClose();
        setFormData({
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
        setErrors({});
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-container">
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

                {/* Main Form Modal */}
                <div className="modal-content">
                    <div className="modal-header">
                        <h2>Traveller Application Form</h2>
                        <button onClick={onClose} className="close-btn" type="button">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="application-form">
                        <div className="form-body">
                            {/* Section A: Personal Information */}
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
                                        <label htmlFor="gender">Gender</label>
                                        <select
                                            id="gender"
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleInputChange}
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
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
                                        <label htmlFor="id_number">National ID / Passport Number *</label>
                                        <input
                                            type="text"
                                            id="id_number"
                                            name="id_number"
                                            value={formData.id_number}
                                            onChange={handleInputChange}
                                            className={errors.id_number ? 'error' : ''}
                                            placeholder="Enter ID or passport number"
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
                                            placeholder="Enter your phone number"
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
                                            placeholder="Enter your email address"
                                        />
                                        {errors.email && <span className="error-message">{errors.email}</span>}
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="district">District of Residence</label>
                                        <input
                                            type="text"
                                            id="district"
                                            name="district"
                                            value={formData.district}
                                            onChange={handleInputChange}
                                            placeholder="Enter your district"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="next_of_kin">Next of Kin (Name & Relationship)</label>
                                        <input
                                            type="text"
                                            id="next_of_kin"
                                            name="next_of_kin"
                                            value={formData.next_of_kin}
                                            onChange={handleInputChange}
                                            placeholder="e.g., John Doe - Father"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="kin_contact">Next of Kin Contact</label>
                                        <input
                                            type="text"
                                            id="kin_contact"
                                            name="kin_contact"
                                            value={formData.kin_contact}
                                            onChange={handleInputChange}
                                            placeholder="Next of kin phone number"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section B: Job Preference */}
                            <div className="form-section">
                                <h3 className="section-title">Job Preference</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="position">Position Applied For</label>
                                        <input
                                            type="text"
                                            id="position"
                                            name="position"
                                            value={formData.position}
                                            onChange={handleInputChange}
                                            placeholder="Enter desired position"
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
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="availability">Available From</label>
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

                            {/* Section C: Education & Training */}
                            <div className="form-section">
                                <h3 className="section-title">Education & Training</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="education_level">Highest Education Level</label>
                                        <input
                                            type="text"
                                            id="education_level"
                                            name="education_level"
                                            value={formData.education_level}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Bachelor's Degree, High School"
                                        />
                                    </div>

                                    <div className="form-group full-width">
                                        <label htmlFor="institutions">Institutions & Year</label>
                                        <textarea
                                            id="institutions"
                                            name="institutions"
                                            value={formData.institutions}
                                            onChange={handleInputChange}
                                            placeholder="List your educational institutions and years attended"
                                            rows="3"
                                        />
                                    </div>

                                    <div className="form-group full-width">
                                        <label htmlFor="skills">Skills or Training</label>
                                        <textarea
                                            id="skills"
                                            name="skills"
                                            value={formData.skills}
                                            onChange={handleInputChange}
                                            placeholder="List your relevant skills and training"
                                            rows="3"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section D: Work Experience */}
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
                                            placeholder="Enter your previous job title"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="employer">Employer & Country</label>
                                        <input
                                            type="text"
                                            id="employer"
                                            name="employer"
                                            value={formData.employer}
                                            onChange={handleInputChange}
                                            placeholder="Company name and country"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="duration">Duration (From - To)</label>
                                        <input
                                            type="text"
                                            id="duration"
                                            name="duration"
                                            value={formData.duration}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Jan 2020 - Dec 2023"
                                        />
                                    </div>

                                    <div className="form-group full-width">
                                        <label htmlFor="duties">Duties Description</label>
                                        <textarea
                                            id="duties"
                                            name="duties"
                                            value={formData.duties}
                                            onChange={handleInputChange}
                                            placeholder="Describe your job responsibilities and duties"
                                            rows="4"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section E: Language Proficiency */}
                            <div className="form-section">
                                <h3 className="section-title">Language Proficiency</h3>
                                <div className="form-group">
                                    <label htmlFor="languages">Languages Known</label>
                                    <input
                                        type="text"
                                        id="languages"
                                        name="languages"
                                        value={formData.languages}
                                        onChange={handleInputChange}
                                        placeholder="List languages and proficiency levels"
                                    />
                                </div>
                            </div>

                            {/* Section F: Document Uploads */}
                            <div className="form-section">
                                <h3 className="section-title">Document Uploads</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="id_upload">Upload National ID or Passport</label>
                                        <input type="file" id="id_upload" name="id_upload" accept=".pdf,.jpg,.jpeg,.png" />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="academic_upload">Upload Academic Certificates</label>
                                        <input type="file" id="academic_upload" name="academic_upload" accept=".pdf,.jpg,.jpeg,.png" />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="photo_upload">Upload Passport Photo</label>
                                        <input type="file" id="photo_upload" name="photo_upload" accept=".jpg,.jpeg,.png" />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="other_upload">Other Supporting Documents</label>
                                        <input type="file" id="other_upload" name="other_upload" accept=".pdf,.jpg,.jpeg,.png" />
                                    </div>
                                </div>
                            </div>

                            {/* Section G: Declaration */}
                            <div className="form-section">
                                <h3 className="section-title">Declaration</h3>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label className={`checkbox-label ${errors.declaration ? 'error' : ''}`}>
                                            <input
                                                type="checkbox"
                                                id="declaration"
                                                name="declaration"
                                                checked={formData.declaration}
                                                onChange={handleInputChange}
                                            />
                                            <span className="checkmark"></span>
                                            I hereby declare that the information provided is true and correct to the best of my knowledge.
                                        </label>
                                        {errors.declaration && <span className="error-message">{errors.declaration}</span>}
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="signature">Signature (Type Your Full Name) *</label>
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

                        <div className="form-footer2 py-2 cFlex3">
                            <button type="button" onClick={onClose} className="cancel-btn me-2">
                                Cancel
                            </button>
                            <button style={{ whiteSpace: "nowrap" }} type="submit" className="submit-btn" disabled={isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <style jsx>{`
        :root {
          --primary: #1375BA;
          --primary-light: #1375BA20;
        }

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
          z-index: 1000;
          padding: 20px;
          backdrop-filter: blur(4px);
          overflow-y: auto;
        }

        .modal-container {
          position: relative;
          width: 100%;
          max-width: 900px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 20px 0;
        }

        .modal-content {
          background: white;
          border-radius: 16px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
          width: 100%;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px 32px;
          border-bottom: 1px solid #e5e7eb;
          background: linear-gradient(135deg, var(--primary) 0%, #0f5f99 100%);
          color: white;
          flex-shrink: 0;
        }

        .modal-header h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          transition: background-color 0.2s;
        }

        .close-btn:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        .application-form {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .form-body {
          overflow-y: auto;
          flex: 1;
          padding: 32px;
          max-height: calc(90vh - 160px);
        }

        .form-section {
          margin-bottom: 32px;
        }

        .section-title {
          color: var(--primary);
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 20px;
          padding-bottom: 8px;
          border-bottom: 2px solid #e5e7eb;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group label {
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
          font-size: 14px;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: 12px 16px;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          font-size: 14px;
          transition: border-color 0.2s, box-shadow 0.2s;
          background: white;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(19, 117, 186, 0.1);
        }

        .form-group input.error,
        .form-group select.error,
        .form-group textarea.error {
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
        }

        .form-group input[type="file"] {
          padding: 8px;
          border: 2px dashed #d1d5db;
          background: #f9fafb;
        }

        .form-group input[type="file"]:focus {
          border-color: var(--primary);
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          cursor: pointer;
          font-size: 14px;
          line-height: 1.5;
          gap: 12px;
        }

        .checkbox-label.error {
          color: #dc2626;
        }

        .checkbox-label input[type="checkbox"] {
          width: 18px;
          height: 18px;
          margin: 0;
          cursor: pointer;
        }

        .error-message {
          color: #dc2626;
          font-size: 12px;
          margin-top: 4px;
          display: block;
        }

        .form-footer {
          display: flex;
          justify-content: flex-end;
          gap: 16px;
          padding: 24px 32px;
          border-top: 1px solid #e5e7eb;
          background: #f9fafb;
          flex-shrink: 0;
        }

        .cancel-btn {
          padding: 12px 24px;
          border: 2px solid #d1d5db;
          background: white;
          color: #6b7280;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .cancel-btn:hover {
          background: #f3f4f6;
          border-color: #9ca3af;
        }

        .submit-btn {
          padding: 12px 24px;
          background: linear-gradient(135deg, var(--primary) 0%, #0f5f99 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          min-width: 140px;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(19, 117, 186, 0.4);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Success Modal */
        .success-modal {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
          border-radius: 16px;
        }

        .success-content {
          background: white;
          padding: 48px;
          border-radius: 16px;
          text-align: center;
          max-width: 400px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
        }

        .success-icon {
          color: #10b981;
          margin-bottom: 24px;
        }

        .success-content h3 {
          color: var(--primary);
          margin-bottom: 16px;
          font-size: 20px;
        }

        .success-content p {
          color: #6b7280;
          margin-bottom: 32px;
          line-height: 1.6;
        }

        .success-btn {
          padding: 12px 32px;
          background: linear-gradient(135deg, var(--primary) 0%, #0f5f99 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .success-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(19, 117, 186, 0.4);
        }

        @media (max-width: 768px) {
          .modal-overlay {
            padding: 10px;
            align-items: flex-start;
          }

          .modal-container {
            min-height: auto;
            padding: 10px 0;
          }

          .modal-content {
            max-height: calc(100vh - 20px);
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-body {
            padding: 20px;
            max-height: calc(100vh - 180px);
          }

          .modal-header {
            padding: 20px;
          }

          .modal-header h2 {
            font-size: 20px;
          }

          .form-footer {
            padding: 20px;
            gap: 12px;
          }

          .cancel-btn,
          .submit-btn {
            width: 100%;
            justify-content: center;
          }

          .success-content {
            padding: 32px 24px;
            margin: 20px;
          }

          .success-content h3 {
            font-size: 18px;
          }

          .success-content p {
            font-size: 14px;
          }
        }

        @media (max-width: 480px) {
          .modal-overlay {
            padding: 5px;
          }

          .modal-container {
            padding: 5px 0;
          }

          .modal-content {
            max-height: calc(100vh - 10px);
            border-radius: 12px;
          }

          .form-body {
            padding: 15px;
            max-height: calc(100vh - 140px);
          }

          .modal-header {
            padding: 15px;
          }

          .modal-header h2 {
            font-size: 18px;
          }

          .form-footer {
            padding: 15px;
          }

          .section-title {
            font-size: 16px;
          }

          .form-grid {
            gap: 15px;
          }

          .form-group input,
          .form-group select,
          .form-group textarea {
            padding: 10px 12px;
            font-size: 14px;
          }

          .form-group label {
            font-size: 13px;
          }

          .error-message {
            font-size: 11px;
          }
          }
      `}</style>
        </div>
    );
};

const HeroSection = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    return (
        <>
            <section className="hero-section cFlex">
                <div>
                    <div className='cFlex'>
                        <div className="bg-white p-3 rounded">
                            <img src="/images/logo.jpeg" className="hero-logo" alt="" />
                        </div>
                    </div>
                    <div className="cFlex mt-5">
                        <a href='/application' >
                            <button
                                type="button"
                                className="themeBtn ObjectiveRegular"
                            // onClick={openModal}
                            >
                                Start the Journey
                            </button>
                        </a>
                    </div>
                </div>
            </section>

            {/* <JobApplicationModal isOpen={isModalOpen} onClose={closeModal} /> */}
        </>
    );
};

export default HeroSection;