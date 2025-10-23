'use client';

import { Icon } from '@iconify/react';
import React from 'react';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-content">
                {/* Company Info Section */}
                <div className="footer-section">
                    <div className="footer-logo">
                        <img src="/images/logo.png" alt="IORL Logo" className="footer-logo-img" />
                    </div>
                    <p className="footer-description">
                        Interconnect Overseas Recruitment Limited - Bridging the gap between employers and skilled professionals worldwide.
                    </p>
                </div>

                {/* Quick Links */}
                <div className="footer-section">
                    <h4>Quick Links</h4>
                    <ul className="footer-links">
                        <li><a href="#">Home</a></li>
                        <li><a href="#">About Us</a></li>
                        {/* <li><a href="#services">Services</a></li>
                        <li><a href="#careers">Careers</a></li>
                        <li><a href="#contact">Contact</a></li> */}
                    </ul>
                </div>

                {/* Contact Info */}
                <div className="footer-section">
                    <h4>Contact Info</h4>
                    <div className="contact-info">
                        <div className="contact-item">
                            <span className="contact-icon"><Icon icon="mynaui:location" width="24" height="24" /></span>
                            <span>Opp KPI, Plot 29 Hancook Rd, Kampala</span>
                        </div>
                        <div className="contact-item">
                            <span className="contact-icon"><Icon icon="mdi-light:phone" width="24" height="24" /></span>
                            <span>+256 774 545 273</span>
                        </div>
                        <div className="contact-item">
                            <span className="contact-icon"><Icon icon="mage:email" width="24" height="24" /></span>
                            <span>info@interconnectoverseas.com</span>
                        </div>
                    </div>
                </div>

                {/* Social Media */}
                <div className="footer-section">
                    <h4>Follow Us</h4>
                    <div className="social-links">
                        <a href="#" className="social-link" aria-label="Facebook">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                        </a>
                        <a href="#" className="social-link" aria-label="Twitter">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                            </svg>
                        </a>
                        <a href="#" className="social-link" aria-label="LinkedIn">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="footer-bottom">
                <div className="footer-bottom-content">
                    <p>&copy; {currentYear} Interconnect Overseas Recruitment Limited (IORL). All rights reserved.</p>
                    {/* <div className="footer-bottom-links">
                        <a href="#privacy">Privacy Policy</a>
                        <span className="separator">|</span>
                        <a href="#terms">Terms of Service</a>
                    </div> */}
                </div>
            </div>

            <style jsx>{`
                .footer {
                    background: linear-gradient(135deg, #1375BA 0%, #0f5f99 100%);
                    color: white;
                    margin-top: auto;
                }

                .footer-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 50px 20px 30px;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 40px;
                }

                .footer-section h4 {
                    font-size: 18px;
                    font-weight: 600;
                    margin-bottom: 20px;
                    color: white;
                }

                .footer-logo-img {
                    height: 60px;
                    width: auto;
                    margin-bottom: 15px;
                    filter: brightness(0) invert(1);
                }

                .footer-description {
                    font-size: 14px;
                    line-height: 1.6;
                    color: rgba(255, 255, 255, 0.9);
                    margin: 0;
                }

                .footer-links {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }

                .footer-links li {
                    margin-bottom: 10px;
                }

                .footer-links a {
                    color: rgba(255, 255, 255, 0.9);
                    text-decoration: none;
                    font-size: 14px;
                    transition: color 0.3s ease;
                }

                .footer-links a:hover {
                    color: white;
                    text-decoration: underline;
                }

                .contact-info {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .contact-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.9);
                }

                .contact-icon {
                    font-size: 16px;
                }

                .social-links {
                    display: flex;
                    gap: 15px;
                }

                .social-link {
                    color: rgba(255, 255, 255, 0.9);
                    transition: all 0.3s ease;
                    padding: 8px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.1);
                }

                .social-link:hover {
                    color: white;
                    background: rgba(255, 255, 255, 0.2);
                    transform: translateY(-2px);
                }

                .footer-bottom {
                    border-top: 1px solid rgba(255, 255, 255, 0.2);
                    background: rgba(0, 0, 0, 0.1);
                }

                .footer-bottom-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 14px;
                    color: rgba(255, 255, 255, 0.9);
                }

                .footer-bottom-links {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .footer-bottom-links a {
                    color: rgba(255, 255, 255, 0.9);
                    text-decoration: none;
                    transition: color 0.3s ease;
                }

                .footer-bottom-links a:hover {
                    color: white;
                    text-decoration: underline;
                }

                .separator {
                    color: rgba(255, 255, 255, 0.5);
                }

                /* Mobile Responsive */
                @media (max-width: 768px) {
                    .footer-content {
                        grid-template-columns: 1fr;
                        gap: 30px;
                        padding: 40px 20px 20px;
                        text-align: center;
                    }

                    .footer-section {
                        text-align: center;
                    }

                    .contact-info {
                        align-items: center;
                    }

                    .footer-bottom-content {
                        flex-direction: column;
                        gap: 15px;
                        text-align: center;
                    }

                    .social-links {
                        justify-content: center;
                    }
                }

                @media (max-width: 480px) {
                    .footer-content {
                        padding: 30px 15px 15px;
                    }

                    .footer-section h4 {
                        font-size: 16px;
                    }

                    .footer-description,
                    .footer-links a,
                    .contact-item {
                        font-size: 13px;
                    }

                    .footer-logo-img {
                        height: 50px;
                    }
                }
            `}</style>
        </footer>
    );
};

export default Footer;