import React, { useEffect } from 'react'
import './App.css'
import { Outlet, useLocation } from "react-router-dom";
import { messaging, requestPermissionAndGetToken } from "./firebase";
import { onMessage } from "firebase/messaging";
import Navbar from './Components/Navbar';
import Header from './Components/Header';
import NoticeBanner from './Components/NoticeBanner';

function App() {
  const location = useLocation()
  // useEffect(() => {
  //   requestPermissionAndGetToken().then(token => {
  //     if (token) console.log("FCM Token:", token);
  //   });

  //   onMessage(messaging, (payload) => {
  //     window.dispatchEvent(new CustomEvent("fcm-message", { 
  //       detail: payload.notification 
  //     }));
  //   });
  // }, []);

  const showShell = location.pathname !== '/'

  return (
    <div className={`min-h-screen flex flex-col ${showShell ? 'bg-black' : ''}`}>
      <NoticeBanner />
      {showShell && <Header />}
      {showShell && <Navbar />}
      <main className={`flex-grow ${showShell ? 'pt-20 pb-15 lg:pb-0 lg:pl-20' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}

export default App;