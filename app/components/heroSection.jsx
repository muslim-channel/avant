'use client';

import React, { useState } from 'react';
import { submitJobApplication } from '../api';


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
                            <img src="/images/logo.png" style={{ height: "auto", width: "100%" }} className="hero-logo" alt="" />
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