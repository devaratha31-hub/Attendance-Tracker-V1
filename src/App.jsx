import React, { useEffect } from 'react'
import './App.css'
import Home from './Pages/Home'
import Login from './Pages/Login'
import { Outlet } from "react-router-dom";
import FooterComponent from "./Components/FooterComponent";
import ToastNotification from './Components/ToastNotification';
import { messaging, requestPermissionAndGetToken } from "./firebase";
import { onMessage } from "firebase/messaging";

function App() {

  useEffect(() => {
    requestPermissionAndGetToken().then(token => {
      if (token) console.log("FCM Token:", token);
    });

    onMessage(messaging, (payload) => {
      window.dispatchEvent(new CustomEvent("fcm-message", { 
        detail: payload.notification 
      }));
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <ToastNotification />
      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
}

export default App;