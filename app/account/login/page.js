'use client';

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Icon } from '@iconify/react';
import { useRouter, usePathname } from 'next/navigation';
import CButton from '@/app/components/cButtons';
import CInput from '@/app/components/cInput';
import CLoader from '@/app/components/cLoader';
import useSnack from '@/app/context_hooks/useSnack';
import { AuthContext } from '@/app/context_hooks/AuthContext';

function LoginPageMain(props) {
    const [userNumber, setUserNumber] = useState("");
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("Payment successful. BarakahAllahu fik");
    const { handleSetUser } = useContext(AuthContext);
    const navigate = useRouter();
    const { showSnack, hideSnack, SnackbarComponent } = useSnack();
    const [showPassword, setShowPassword] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [redirectTo, setRedirectTo] = useState('');
    const location = usePathname();

    useEffect(() => {
        const storedData = sessionStorage.getItem('loginData');
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            setRedirectTo(parsedData.redirectTo)
            sessionStorage.removeItem('loginData');
        } else {
            // navigate("/mchat")
        }
    }, []);


    const handleLogin = async () => {

        if (userNumber == '') {
            showSnack("User number required")
            return;
        }


        if (password == '') {
            showSnack("Password required", "error")
            return;
        }

        setLoading(true)
        try {
            const response = await axios.post(
                'https://muslimchanneladmin.info/api/users/web_login/',
                {
                    phone_number: userNumber,
                    password: password,
                    type: "ezvisa",
                    // amount: 200,
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );
            // localStorage.clear()
            console.log(response.data)
            if (response.data.message === "Wrong Email or Password") {
                showSnack("Wrong Email or Password", "error")
                setLoading(false)
            } else {
                setLoading(false)
                handleSetUser(response.data.user);
                navigate.replace(`/admin`);
            }
        } catch (error) {
            showSnack("An error occured. Please try again", "error")
            setLoading(false)
        }

    };

    const handleRedirect = () => {
        navigate.push("/account/user/register")
    };

    const handleUserNumberChange = (event) => {
        setUserNumber(event.target.value);
    };

    const handlePassword = (event) => {
        setPassword(event.target.value);
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };


    return (
        <>
            <SnackbarComponent />
            <div className="bg-light row cFlex w-100 mx-auto py-5" style={{ minHeight: "100vh", height: "auto" }}>
                <div style={{ borderRadius: "20px" }} className='col-11 col-sm-9 col-md-6 col-lg-5 col-xl-4 col-xxl-3 cShadowSmall bg-white text-start cFlex h-100'>
                    <div className="w-100 px-3 py-5">
                        <div className="mt-2 d-flex justify-content-center align-items-center">
                            <img className="text-cente themeBg px-4 py-3 rounded" style={{ height: "100px" }} src="/images/logo2.png"></img>
                        </div>
                        <div className="w-100 px-3 py-5">
                            <div className='mb-4'>
                                <CInput
                                    themeColor="#1375BA"
                                    bgColor='#F3F3F3'
                                    key={4}
                                    label={"Phone Number"}
                                    type={"text"}
                                    id={4}
                                    name={"phone_number"}
                                    value={userNumber}
                                    onChange={handleUserNumberChange}
                                    required={true}
                                />
                            </div>

                            <div className='mb-3 cFlex' style={{ height: "45px", position: "relative" }}>
                                <CInput
                                    themeColor="#1375BA"
                                    bgColor='#F3F3F3'
                                    key={5}
                                    label={"Password"}
                                    type={showPassword ? "text" : "password"}
                                    id={5}
                                    name={"password"}
                                    value={password}
                                    onChange={handlePassword}
                                    required={true}
                                />
                                <Icon
                                    onClick={togglePasswordVisibility}
                                    icon={showPassword ? "mdi:eye-off" : "mdi:eye"}
                                    width="20"
                                    height="20"
                                    style={{ position: "absolute", right: 10, top: 17 }}
                                />
                            </div>

                            {(!loading) ?
                                <CButton handleClick={handleLogin} height="40px" className="themeBg text-white w-100" text="LOGIN" fontSize="13px" fontWeight="bold" borderRadius="20px" />
                                : <CLoader black="yes" />
                            }
                        </div>
                    </div>
                </div>
                <div className="" style={{ position: "absolute", top: 0, left: 5 }}>
                    <Icon onClick={() => { navigate.back() }} className="ms-1 mt-3 txtGray" fontSize={25} icon="pepicons-pop:angle-left-circle" style={{ cursor: "pointer" }} />
                </div>
            </div>
        </>
    );
}

export default LoginPageMain;