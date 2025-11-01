// api.js - Job Application API Functions

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://muslimchanneladmin.info';

/**
 * Submit a new job application
 * @param {Object} formData - The job application form data
 * @param {FileList} files - Optional files to upload
 * @returns {Promise<Object>} Response from the API
 */
export const submitJobApplication = async (formData, files = {}) => {
    try {
        // Create FormData object for multipart/form-data
        const submitData = new FormData();

        // Add all form fields to FormData
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
                submitData.append(key, formData[key]);
            }
        });

        // Add file uploads if present
        if (files.id_upload) {
            submitData.append('id_upload', files.id_upload);
        }
        if (files.academic_upload) {
            submitData.append('academic_upload', files.academic_upload);
        }
        if (files.photo_upload) {
            submitData.append('photo_upload', files.photo_upload);
        }
        if (files.other_upload) {
            submitData.append('other_upload', files.other_upload);
        }
        if (files.proof_of_ownership) {
            submitData.append('proof_of_ownership', files.proof_of_ownership);
        }
        if (files.passport_bio_page) {
            submitData.append('passport_bio_page', files.passport_bio_page);
        }

        const response = await fetch(`${API_BASE_URL}/api/gen/travel_applications/`, {
            method: 'POST',
            body: submitData,
            headers: {
                // Don't set Content-Type header - let browser set it for FormData
                'Accept': 'application/json',
            },
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        console.log('Job application submitted successfully:', responseData);
        return {
            success: true,
            data: responseData,
            message: 'Job application submitted successfully!'
        };

    } catch (error) {
        console.error('Error submitting job application:', error);

        // Handle different types of errors
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            return {
                success: false,
                error: 'Network error. Please check your internet connection and try again.',
                details: error.message
            };
        }

        if (error.message.includes('400')) {
            return {
                success: false,
                error: 'Invalid form data. Please check your inputs and try again.',
                details: error.message
            };
        }

        if (error.message.includes('500')) {
            return {
                success: false,
                error: 'Server error. Please try again later.',
                details: error.message
            };
        }

        return {
            success: false,
            error: 'An unexpected error occurred. Please try again.',
            details: error.message
        };
    }
};

/**
 * Get all job applications (admin only)
 * @param {Object} filters - Optional filters for the request
 * @returns {Promise<Object>} Response from the API
 */
export const getJobApplications = async (filters = {}) => {
    try {
        // Build query parameters
        const queryParams = new URLSearchParams();

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                queryParams.append(key, filters[key]);
            }
        });

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/api/gen/travel_applications/${queryString ? `?${queryString}` : ''}`;

        console.log("using url: ", url)


        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                // Add authorization header if needed
                // 'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        const responseData = await response.json();

        console.log("result: ", responseData)

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'Job applications retrieved successfully!'
        };

    } catch (error) {
        console.error('Error fetching job applications:', error);
        return {
            success: false,
            error: 'Failed to fetch job applications.',
            details: error.message
        };
    }
};

/**
 * Get a specific job application by ID
 * @param {string} applicationId - The ID of the job application
 * @returns {Promise<Object>} Response from the API
 */
export const getJobApplication = async (applicationId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/gen/travel_applications/${applicationId}/`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
        });

        console.log("link herer: ", `${API_BASE_URL}/api/gen/travel_applications/${applicationId}/`)

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'Job application retrieved successfully!'
        };

    } catch (error) {
        console.error('Error fetching job application:', error);
        return {
            success: false,
            error: 'Failed to fetch job application.',
            details: error.message
        };
    }
};

/**
 * Update job application status (admin only)
 * @param {string} applicationId - The ID of the job application
 * @param {string} status - The new status
 * @param {string} reviewNotes - Optional review notes
 * @returns {Promise<Object>} Response from the API
 */
export const updateJobApplicationStatus = async (applicationId, status, reviewNotes = '') => {
    try {
        // Create FormData instead of JSON
        const formData = new FormData();
        formData.append('status', status);
        if (reviewNotes && reviewNotes.trim() !== '') {
            formData.append('review_notes', reviewNotes);
        }

        console.log('🔗 API URL:', `${API_BASE_URL}/api/gen/travel_applications/${applicationId}/update-status/`);
        console.log('📝 FormData contents:');
        for (let [key, value] of formData.entries()) {
            console.log(`  ${key}: ${value}`);
        }

        const response = await fetch(`${API_BASE_URL}/api/gen/travel_applications/${applicationId}/update-status/`, {
            method: 'PATCH',
            headers: {
                'Accept': 'application/json',
                // DO NOT set Content-Type - let browser set it automatically for FormData
                // 'Content-Type': 'multipart/form-data', // ❌ Don't set this
            },
            body: formData,  // Send FormData instead of JSON string
        });

        console.log('📡 Response status:', response.status);
        console.log('📡 Response content-type:', response.headers.get('content-type'));

        if (!response.ok) {
            const errorText = await response.text();
            console.log('❌ Error response:', errorText);
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }

        const responseData = await response.json();

        return {
            success: true,
            data: responseData,
            message: 'Job application status updated successfully!'
        };

    } catch (error) {
        console.error('Error updating job application status:', error);
        return {
            success: false,
            error: 'Failed to update job application status.',
            details: error.message
        };
    }
};

/**
 * Get job application statistics (admin only)
 * @returns {Promise<Object>} Response from the API
 */
export const getJobApplicationStats = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/job-applications/statistics/`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                // Add authorization header if needed
                // 'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'Statistics retrieved successfully!'
        };

    } catch (error) {
        console.error('Error fetching job application statistics:', error);
        return {
            success: false,
            error: 'Failed to fetch statistics.',
            details: error.message
        };
    }
};

/**
 * Bulk update job application statuses (admin only)
 * @param {Array} applicationIds - Array of application IDs
 * @param {string} status - The new status
 * @param {string} reviewNotes - Optional review notes
 * @returns {Promise<Object>} Response from the API
 */
export const bulkUpdateJobApplications = async (applicationIds, status, reviewNotes = '') => {
    try {
        const response = await fetch(`${API_BASE_URL}/job-applications/bulk-status-update/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                // Add authorization header if needed
                // 'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify({
                application_ids: applicationIds,
                status: status,
                review_notes: reviewNotes
            }),
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'Job applications updated successfully!'
        };

    } catch (error) {
        console.error('Error bulk updating job applications:', error);
        return {
            success: false,
            error: 'Failed to update job applications.',
            details: error.message
        };
    }
};

/**
 * Helper function to prepare form data for API submission
 * @param {Object} formData - Raw form data from the form
 * @returns {Object} Formatted data for API submission
 */
export const prepareJobApplicationData = (formData) => {
    // Create a copy of the form data
    const apiData = { ...formData };

    // Convert field names to match backend expectations
    if (apiData.full_name) apiData.full_name = apiData.full_name.trim();
    if (apiData.nationality) apiData.nationality = apiData.nationality.trim();
    if (apiData.id_number) apiData.id_number = apiData.id_number.trim();
    if (apiData.phone) apiData.phone = apiData.phone.trim();
    if (apiData.email) apiData.email = apiData.email.trim();
    if (apiData.signature) apiData.signature = apiData.signature.trim();

    // Ensure boolean values are properly formatted
    apiData.declaration = Boolean(apiData.declaration);

    // Remove empty strings and convert to null for optional fields
    Object.keys(apiData).forEach(key => {
        if (apiData[key] === '' || apiData[key] === undefined) {
            delete apiData[key];
        }
    });

    return apiData;
};

/**
 * Helper function to extract files from form inputs
 * @param {HTMLFormElement} form - The form element
 * @returns {Object} Object containing file inputs
 */
export const extractFormFiles = (form) => {
    const files = {};

    const fileInputs = form.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        if (input.files && input.files.length > 0) {
            files[input.name] = input.files[0];
        }
    });

    return files;
};

/**
 * Validate file size and type before upload
 * @param {File} file - The file to validate
 * @param {number} maxSizeMB - Maximum file size in MB
 * @param {Array} allowedTypes - Array of allowed MIME types
 * @returns {Object} Validation result
 */
export const validateFile = (file, maxSizeMB = 5, allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']) => {
    if (!file) {
        return { isValid: true, error: null };
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
        return {
            isValid: false,
            error: `File size must be less than ${maxSizeMB}MB. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`
        };
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
        return {
            isValid: false,
            error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
        };
    }

    return { isValid: true, error: null };
};


/**
 * Get job application statistics (total, pending, approved)
 * @param {Object} filters - Optional filters for statistics (user_id, status, etc.)
 * @returns {Promise<Object>} Response from the API
 */
export const getJobApplicationStatistics = async (filters = {}) => {
    try {
        // Build query parameters
        const queryParams = new URLSearchParams();

        Object.keys(filters).forEach(key => {
            if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                queryParams.append(key, filters[key]);
            }
        });

        const queryString = queryParams.toString();
        const url = `${API_BASE_URL}/api/gen/travel_applications/statistics/${queryString ? `?${queryString}` : ''}`;

        console.log("Fetching statistics from URL: ", url);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
        });

        const responseData = await response.json();

        console.log("Statistics result: ", responseData);

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'Statistics retrieved successfully!'
        };

    } catch (error) {
        console.error('Error fetching statistics:', error);
        return {
            success: false,
            error: 'Failed to fetch statistics.',
            details: error.message
        };
    }
};


/**
 * Get general application statistics for entire dataset including:
 * - ID type breakdown (No ID, National ID, Passport)
 * - Admin-wise application counts with status breakdown
 * - Job category distribution (Cleaner, Bike Rider, Construction Worker, Kitchen Helper)
 * - Payment status distribution (Will Pay, Paid Full Amount, Part Payment, No Money)
 * 
 * Note: This endpoint returns statistics for ALL applications (no filters applied)
 * 
 * @returns {Promise<Object>} Response from the API
 */
export const getGeneralStatistics = async () => {
    try {
        const url = `${API_BASE_URL}/api/gen/travel_applications/general-stats/?registra=avant`;

        console.log("Fetching general statistics from URL: ", url);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
        });

        const responseData = await response.json();

        console.log("General statistics result: ", responseData);

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return {
            success: true,
            data: responseData,
            message: 'General statistics retrieved successfully!'
        };

    } catch (error) {
        console.error('Error fetching general statistics:', error);
        return {
            success: false,
            error: 'Failed to fetch general statistics.',
            details: error.message
        };
    }
};


// Export default for convenience
export default {
    submitJobApplication,
    getJobApplications,
    getJobApplication,
    updateJobApplicationStatus,
    getJobApplicationStats,
    bulkUpdateJobApplications,
    getJobApplicationStatistics,
    prepareJobApplicationData,
    extractFormFiles,
    validateFile,
    getGeneralStatistics
};


