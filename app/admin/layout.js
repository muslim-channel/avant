'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { Icon } from "@iconify/react";
import { usePathname, useRouter } from "next/navigation";
import EventSmallNav from "../components/sidebarNav";
import { startTopLoader } from "@/functions";
import Loader from "../components/loader";
import { AuthContext } from "../context_hooks/AuthContext";
import useSnack from "../context_hooks/useSnack";

export default function AdminHome({ children }) {
    const navigate = useRouter();
    const { user, logout } = useContext(AuthContext);
    const { showSnack, hideSnack, SnackbarComponent } = useSnack();
    const location = usePathname();
    const [selected, setSelected] = useState(null);
    const [showChildren, setShowChildren] = useState(false);

    useLayoutEffect(() => {
        const delay = 100;
        const timeoutId = setTimeout(() => {
            if (user === null) {
                showSnack("You need to sign in first", "error");

                navigate.push('/account/login');
                const navigationData = {
                    redirectTo: "/admin/programs",
                };
                sessionStorage.setItem('loginData', JSON.stringify(navigationData));
            } else {
                setShowChildren(true)
            }
        }, delay);

        return () => clearTimeout(timeoutId);
    }, [user]);


    // Base links available to all users
    const baseLinks = [
        {
            id: 1,
            link: "/admin",
            name: "Registration",
            icon: "material-symbols-light:dashboard-outline-rounded"
        },
    ];

    // Stats link only for specific users
    const statsLink = {
        id: 2,
        link: "/admin/stats",
        name: "Stats",
        icon: "material-symbols:bar-chart-rounded"
    };

    const logoutLink = {
        id: 4,
        link: "/account/login_main",
        name: "Logout",
        icon: "material-symbols-light:logout-rounded"
    };

    // Conditionally add stats link for users with ID 260 or 37
    const links = [
        ...baseLinks,
        ...(user && (user.id === 260 || user.id === 37) ? [statsLink] : []),
        logoutLink
    ];

    const handleLogout = () => {
        showSnack('Successfully logged out', 'success');
        setTimeout(() => {
            logout();
            navigate.replace(`/admin`);
        }, 2000);
    };



    return (showChildren) ? (
        <div className="text-center"  >
            <SnackbarComponent />
            <div className="row d-flex justify-content-end w-100 mx-auto" >
                <div className="d-none d-lg-block col-12 col-lg-3 col-xxl-2 bg-light mx-2 mb-2 mt-2" style={{ borderRadius: "10px", position: "fixed", zIndex: 999, top: 0, left: 0, bottom: 0 }}>
                    <div className="" style={{ position: "sticky", top: 10, height: "100vh" }}  >
                        <div style={{ borderRadius: "10px" }} className="mt-2 p-3 d-flex themeBg justify-content-center align-items-center">
                            <div className="cFlex">
                                <div className="themeBg">
                                    <img className="text-center" style={{ width: "100px" }} src="/images/logo.jpeg"></img>
                                </div>
                            </div>
                        </div>
                        {
                            links.map((link, index) => (
                                <div key={index} onClick={() => {
                                    if (link.name !== "Logout") {
                                        startTopLoader()
                                        setSelected(link)
                                        navigate.push(link.link)
                                    } else {
                                        handleLogout()
                                    }
                                }} className={`${(selected !== null) ? `${(selected.name === link.name) ? "eventManageLinksActive" : "eventManageLinks"}` : "eventManageLinks"} eventManageLinks py-1 mt-2 text-start w-100`} >
                                    <div className="cFlex2 px-3">
                                        <Icon icon={link.icon} className="icon text-dark" fontSize={20} />
                                        <div>
                                            <h5 className="NexaLight mt-2 ms-2 ObjectiveRegular" style={{ fontSize: "18px" }} >{link.name}</h5>
                                            {
                                                (link.name === "Logout") ?
                                                    (user !== null) ? <h5 className="NexaRegular ms-2" style={{ fontSize: "13px", color: "grey", marginTop: "-5px" }} >{user.first_name} {user.last_name}</h5> : <></>
                                                    : <></>
                                            }
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
                <EventSmallNav navlinks={links} />
                <div className="col-12 col-lg-9 col-xxl-10 pt-5 pt-lg-0 px-0 px-lg-2 mx-auto m-lg-0" style={{ position: "relative" }}>
                    <div className="pt-3 pt-lg-0">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    ) : (
        <div className="cFlex" style={{ height: "100vh" }} >
            <Loader />
        </div>
    );
}