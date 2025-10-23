import React from 'react';
import HeroSection from '../components/heroSection';
import { getTags } from '@/metaTag';
import Footer from '../components/footer';


const HomePage = () => {
    return (
        <>
            <div className="home-page">
                <HeroSection />
            </div>
            {/* <div className='row col-11 col-md-10 col-xl-9 col-xxl-7 mx-auto my-5 py-5'>
                <div className='col-11 col-lg-4 text-center'>
                    <div className='text-center text-lg-start col-8 mx-auto'>
                        <h5>Mr. Munanura Wycliffe</h5>
                        <h5 style={{ marginTop: "-5px" }}>Managing Director</h5>
                    </div>
                    <img className='w-75 mt-2' src="/images/ceo.png" alt="" />
                </div>
                <div className='col-11 col-lg-8 mt-5 mt-lg-0'>
                    <p style={{ fontSize: "20px" }}>
                        The global movement to end poverty and boost shared prosperity hinges in large part on the types of jobs that the working age population will have. In Uganda, as it is for many other countries, increasing labour force involvement and ensuring that workers have access to good jobs will continue to be a challenge for years to come.
                    </p>
                    <p style={{ fontSize: "20px" }}>
                        As outlined in the World Bank’s 2013 World Development Report, beyond policies that facilitate investments and growth, advancing the global jobs agenda requires the right investment in people – the right skills for people to secure good jobs, the right protection for people against risks arising from unstable economies, and the right mechanisms to help people transition smoothly out of inactivity and unemployment into jobs, and from low to higher productivity jobs.
                    </p>
                    <p style={{ fontSize: "20px" }}>
                        At Interconnect Overseas Recruitment Limited (IORL), we were established to try as much as we can to bridge the widening gap between potential employers and potential employees in a legal, orderly and ethical manner. Identifying potential employees or job-seekers is not a problem; It’s due to this very reason that we invite all potential employers around the world to look towards IORL as true partner in matching potential employers and reliable, dependable and skilled employees.
                    </p>
                </div>
            </div>
            <div className='text-center col-8 mx-auto'>
                <h5 className='ObjectiveBold'>Our Partners</h5>
            </div>
            <div className='cFlex py-4 my-4' style={{ overflowX: "scroll" }}>
                <img className='w-auto' height={200} src="/images/partners.png" alt="" />
            </div> */}
            {/* <Footer /> */}
        </>
    );
};

export default HomePage;