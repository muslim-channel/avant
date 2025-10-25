'use client';

import { getGeneralStatistics } from '@/app/api';
import { Icon } from '@iconify/react';
import React, { useState, useEffect } from 'react';

const Statistics = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStatistics();
    }, []);

    const fetchStatistics = async () => {
        try {
            setLoading(true);
            const result = await getGeneralStatistics();

            if (result.success) {
                setStats(result.data);
                setError(null);
            } else {
                setError(result.error || 'Failed to load statistics');
            }
        } catch (err) {
            setError('An error occurred while fetching statistics');
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculatePercentage = (value, total) => {
        if (!total || total === 0) return '0.0';
        return ((value / total) * 100).toFixed(1);
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: '#fbbf24',
            approved: '#10b981',
            rejected: '#ef4444',
            under_review: '#3b82f6',
            on_hold: '#8b5cf6'
        };
        return colors[status] || '#6b7280';
    };

    if (loading) {
        return (
            <div className="statistics-container">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading statistics...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="statistics-container">
                <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    <p>{error}</p>
                    <button onClick={fetchStatistics} className="retry-button">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="statistics-container">
                <p>No statistics available</p>
            </div>
        );
    }

    return (
        <div className="statistics-container">
            <div className="statistics-header">
                <h1>Application Statistics</h1>
                <button onClick={fetchStatistics} className="refresh-button">
                    <i className="fas fa-sync-alt"></i> Refresh
                </button>
            </div>

            {/* Total Applications Card */}
            <div className="stats-overview">
                <div className="stat-card total-card">
                    <div className="stat-icon">
                        <Icon icon="fluent:people-team-20-regular" width="40" height="40" />
                    </div>
                    <div className="stat-content">
                        <h3>Total Applications</h3>
                        <p className="stat-number">{stats.total_applications}</p>
                    </div>
                </div>
            </div>

            {/* ID Type Statistics */}
            <div className="stats-section">
                <h2 className="section-title">
                    <i className="fas fa-id-card"></i> ID Type Distribution
                </h2>
                <div className="stats-grid">
                    {Object.entries(stats.id_type_stats.breakdown).map(([type, count]) => (
                        <div key={type} className="stat-card">
                            <div className="stat-header">
                                <h4>{type}</h4>
                                <span className="stat-badge">
                                    {calculatePercentage(count, stats.id_type_stats.total)}%
                                </span>
                            </div>
                            <p className="stat-value">{count}</p>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${calculatePercentage(count, stats.id_type_stats.total)}%`,
                                        backgroundColor: '#3b82f6'
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Job Category Statistics */}
            <div className="stats-section">
                <h2 className="section-title">
                    <i className="fas fa-briefcase"></i> Job Category Distribution
                </h2>
                <div className="stats-grid">
                    {Object.entries(stats.job_category_stats.breakdown).map(([category, count]) => (
                        <div key={category} className="stat-card">
                            <div className="stat-header">
                                <h4>{category}</h4>
                                <span className="stat-badge">
                                    {calculatePercentage(count, stats.job_category_stats.total)}%
                                </span>
                            </div>
                            <p className="stat-value">{count}</p>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${calculatePercentage(count, stats.job_category_stats.total)}%`,
                                        backgroundColor: '#10b981'
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Payment Status Statistics */}
            <div className="stats-section">
                <h2 className="section-title">
                    <i className="fas fa-money-bill-wave"></i> Payment Status Distribution
                </h2>
                <div className="stats-grid">
                    {Object.entries(stats.payment_status_stats.breakdown).map(([status, count]) => (
                        <div key={status} className="stat-card">
                            <div className="stat-header">
                                <h4>{status}</h4>
                                <span className="stat-badge">
                                    {calculatePercentage(count, stats.payment_status_stats.total)}%
                                </span>
                            </div>
                            <p className="stat-value">{count}</p>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${calculatePercentage(count, stats.payment_status_stats.total)}%`,
                                        backgroundColor: '#f59e0b'
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Admin Statistics */}
            <div className="stats-section">
                <h2 className="section-title">
                    <i className="fas fa-users"></i> Admin-wise Application Statistics
                </h2>
                {stats.admin_stats.breakdown.length > 0 ? (
                    <div className="admin-stats-table-container">
                        <table className="admin-stats-table">
                            <thead>
                                <tr>
                                    <th>Admin Name</th>
                                    {/* <th>Email</th> */}
                                    <th className="text-center">Total Added</th>
                                    {/* <th className="text-center">Pending</th>
                                    <th className="text-center">Under Review</th>
                                    <th className="text-center">Approved</th>
                                    <th className="text-center">Rejected</th>
                                    <th className="text-center">On Hold</th> */}
                                </tr>
                            </thead>
                            <tbody>
                                {stats.admin_stats.breakdown.map((admin) => (
                                    <tr key={admin.user_id}>
                                        <td className="admin-name">
                                            <div className="admin-avatar">
                                                {admin.first_name?.charAt(0) || admin.email?.charAt(0) || 'A'}
                                            </div>
                                            <span>{admin.name}</span>
                                        </td>
                                        {/* <td className="admin-email">{admin.email}</td> */}
                                        <td className="text-center">
                                            <span className="total-badge">{admin.total_added}</span>
                                        </td>
                                        {/* <td className="text-center">
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor('pending') }}
                                            >
                                                {admin.pending}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor('under_review') }}
                                            >
                                                {admin.under_review}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor('approved') }}
                                            >
                                                {admin.approved}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor('rejected') }}
                                            >
                                                {admin.rejected}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor('on_hold') }}
                                            >
                                                {admin.on_hold}
                                            </span>
                                        </td> */}
                                    </tr>
                                ))}
                            </tbody>
                            {/* <tfoot>
                                <tr className="totals-row">
                                    <td colSpan="2"><strong>Total</strong></td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.total_added, 0)}
                                        </strong>
                                    </td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.pending, 0)}
                                        </strong>
                                    </td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.under_review, 0)}
                                        </strong>
                                    </td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.approved, 0)}
                                        </strong>
                                    </td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.rejected, 0)}
                                        </strong>
                                    </td>
                                    <td className="text-center">
                                        <strong>
                                            {stats.admin_stats.breakdown.reduce((sum, admin) => sum + admin.on_hold, 0)}
                                        </strong>
                                    </td>
                                </tr>
                            </tfoot> */}
                        </table>
                    </div>
                ) : (
                    <div className="no-data">
                        <i className="fas fa-inbox"></i>
                        <p>No admin statistics available</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Statistics;