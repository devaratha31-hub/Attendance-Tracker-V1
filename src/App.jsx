import React, { useEffect } from 'react'
import './App.css'
import { Outlet, useLocation } from "react-router-dom";
import { messaging, requestPermissionAndGetToken } from "./firebase";
import { onMessage } from "firebase/messaging";
import Navbar from './Components/Navbar';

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

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-grow">
        <Outlet />
        {location.pathname !== '/' && <Navbar />}
      </main>
    </div>
  );
}

export default App;