import React, { useContext } from "react";
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { Icon } from '@iconify/react';
import Ctext from '../components/text';
import Link from 'next/link';
import Space from '../components/space';
import { AuthContext } from '../context_hooks/AuthContext';
import { useRouter } from "next/navigation";

export default function EventSmallNav(props) {
  const [open, setOpen] = React.useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useRouter();

  const toggleDrawer = (newOpen) => () => {
    setOpen(newOpen);
  };

  const handleLogout = () => {
    setTimeout(() => {
      logout();
      navigate.replace(`/admin`);
    }, 2000);
  };

  return (
    <div className="d-block d-lg-none " >
      {/* <Button onClick={toggleDrawer(true)}>Open drawer</Button> */}
      {/* <button onClick={toggleDrawer(true)} className="navbar-toggler my-0 my-lg-2 " type="button">
        <span className="navbar-toggler-icon"></span>
      </button> */}
      <div className="cFlex w-100 " style={{ position: "relative" }} >
        <div className="mx-5 w-100 py-2 px-3 d-flex justify-content-between align-items-center cShadowSmall" style={{ backgroundColor: "white", position: "fixed", top: 0, zIndex: 5 }}>
          <div className="cFlex">
            <div >
              <img className="text-center pe-2" style={{ height: "40px", width: "auto" }} src="/images/logo.jpeg"></img>
            </div>
            {/* <Ctext text="EZVISA" className="ps-2 mt-2 NexaBlack" /> */}
          </div>
          <Icon fontSize={45} onClick={toggleDrawer(true)} className='txtGray' icon="iconamoon:menu-burger-horizontal-bold" />
        </div>
      </div>
      <SwipeableDrawer open={open} anchor='right' PaperProps={{ sx: { width: "90%" }, }} onClose={toggleDrawer(false)}>
        <div className="w-100 h-100 themeBg ps-4" style={{ overflowY: "scroll" }}>
          <Space height="40px" />
          <Icon onClick={toggleDrawer(false)} fontSize={30} className='ms-2' color='white' icon="material-symbols:close" />
          <Space height="40px" />
          {props.navlinks.map((link, index) => {
            if (link.link !== "none") {
              if (link.name === "Logout") {
                return (
                  <div onClick={() => {
                    handleLogout()
                  }} style={{ borderBottom: "1px solid white" }} key={index} className="smallNavLink text-decoration-none p-3 me-4 d-flex justify-content-between align-items-center">
                    <Ctext fontSize="15px" className="text mt-2 NexaBold text-white" text={`${link.name}`} />
                  </div>
                )
              }

              return (
                <Link onClick={toggleDrawer(false)} href={link.link} style={{ borderBottom: "1px solid white" }} key={index} className="smallNavLink text-decoration-none p-3 me-4 d-flex justify-content-between align-items-center">
                  <Ctext fontSize="15px" className="text mt-2 NexaBold text-white" text={`${link.name}`} />
                </Link>
              );
            } else {
              return (
                <Link onClick={toggleDrawer(false)} to={link.link} style={{ borderBottom: "1px solid white" }} key={link.id} className="smallNavLink text-decoration-none p-3 me-4 d-flex justify-content-between align-items-center">
                  <Ctext fontSize="15px" className="text mt-2 NexaBold text-white" text={`${link.name}`} />
                </Link>
              );
            }
          })}
        </div>
      </SwipeableDrawer>
    </div>
  );
}
