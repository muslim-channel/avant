'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { Icon } from "@iconify/react";
import { usePathname, useRouter } from "next/navigation";
import EventSmallNav from "../components/sidebarNav";
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import IconButton from '@mui/material/IconButton'
import { Logout } from "@mui/icons-material";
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


    const links = [
        {
            id: 1,
            link: "/admin",
            name: "Registration",
            icon: "material-symbols-light:dashboard-outline-rounded"
        },
        // {
        //     id: 1,
        //     link: "/admin/imams",
        //     name: "All Imams",
        //     icon: "solar:user-outline"
        // },
        // {
        //     id: 1,
        //     link: "/admin/contributions",
        //     name: "Contributions",
        //     icon: "fluent:money-hand-20-regular"
        // },
        // {
        //     id: 1,
        //     link: "/admin/projects",
        //     name: "Projects",
        //     icon: "mynaui:list"
        // },
        // {
        //     id: 1,
        //     link: "/admin/members",
        //     name: "Members",
        //     icon: "heroicons:users"
        // },
        {
            id: 4,
            link: "/account/login_main",
            name: "Logout",
            icon: "material-symbols-light:logout-rounded"
        },
    ]

    useEffect(() => {
        // navigate.replace("/manage/events/my_events/list")
    }, []);

    // const handleLogout = () => {
    //     showSnack('Successfully logged out', 'success');
    //     setTimeout(() => {
    //         logout();
    //         navigate.replace(`${location}`);

    //         return;
    //     }, 2000);
    // };

    const handleLogout = () => {
        showSnack('Successfully logged out', 'success');
        setTimeout(() => {
            logout();
            navigate.replace(`/`);
        }, 2000);
    };

    function AccountMenu(props) {
        const [anchorEl, setAnchorEl] = useState(false);
        const open = Boolean(anchorEl);
        const handleClick = (event) => {
            setAnchorEl(event.currentTarget);
        };
        const handleClose = () => {
            setAnchorEl(null);
        };
        return (
            <React.Fragment>
                <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
                    <IconButton
                        onClick={handleClick}
                        size="small"
                        sx={{ ml: 2 }}
                        aria-controls={open ? 'account-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                    >
                        {/* <MoreVertIcon className="text-white" /> */}
                        <Icon icon="solar:user-circle-bold" fontSize={40} style={{ color: props.iconColor }} />
                    </IconButton >
                </Box>
                <Menu
                    anchorEl={anchorEl}
                    id="account-menu"
                    open={open}
                    onClose={handleClose}
                    onClick={handleClose}
                    PaperProps={{
                        elevation: 0,
                        sx: {
                            overflow: 'visible',
                            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                            mt: 1.5,
                            '& .MuiAvatar-root': {
                                width: 32,
                                height: 32,
                                ml: -0.5,
                                mr: 1,
                            },
                            '&::before': {
                                content: '""',
                                display: 'block',
                                position: 'absolute',
                                top: 0,
                                right: 14,
                                width: 10,
                                height: 10,
                                bgcolor: 'background.paper',
                                transform: 'translateY(-50%) rotate(45deg)',
                                zIndex: 0,
                            },
                        },
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                    {(user !== null) ?
                        (<MenuItem onClick={props.logout}>
                            <ListItemIcon>
                                <Logout fontSize="small" />
                            </ListItemIcon>
                            Logout
                        </MenuItem>) :
                        (<MenuItem onClick={() => {
                            // setRedirectUrl("/")
                            navigate.push("/account/user/login_main")
                        }}>
                            <ListItemIcon>
                                <Login fontSize="small" />
                            </ListItemIcon>
                            Login
                        </MenuItem>)
                    }
                </Menu>
            </React.Fragment>
        );
    }

    return (showChildren) ? (
        <div className="text-center"  >
            <SnackbarComponent />
            <div className="row d-flex justify-content-end w-100 mx-auto" >
                <div className="d-none d-lg-block col-12 col-lg-3 col-xxl-2 bg-light mx-2 mb-2 mt-2" style={{ borderRadius: "10px", position: "fixed", zIndex: 999, top: 0, left: 0, bottom: 0 }}>
                    <div className="" style={{ position: "sticky", top: 10, height: "100vh" }}  >
                        <div style={{ borderRadius: "10px" }} className="mt-2 p-3 d-flex themeBg justify-content-center align-items-center">
                            <div className="cFlex">
                                <div className="themeBg">
                                    <div className="bg-white p-2 rounded">
                                        <img className="text-center" style={{ width: "100px" }} src="/images/logo.jpg"></img>
                                    </div>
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
                    {/* <div className="px-2 mt-1 mx-2 blurEffect cFlex cShadowSmall py-2 themeBg" style={{position: "sticky", top: 0, zIndex: 999, borderRadius: "8px"}} >
                        <div className="d-flex justify-content-end align-items-center w-100">
                            <UserStatus />
                        </div>
                    </div> */}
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
