import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyCIvf0p_-gT71B9kVEOY9u5Puh9bZ88qds",
  authDomain: "attendancetracker-9e06f.firebaseapp.com",
  projectId: "attendancetracker-9e06f",
  storageBucket: "attendancetracker-9e06f.firebasestorage.app",
  messagingSenderId: "429123437832",
  appId: "1:429123437832:web:3d4eb3c5239f52bb8c18bd",
  measurementId: "G-2M785G2VHD"
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

export const requestPermissionAndGetToken = async () => {
  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    const token = await getToken(messaging, {
      vapidKey: "BJrj4rpAMeW_thhKlTCx8VhfOb-uYw4H_hu4O1c7lDiyfMpydbbiDEw70uo71g5W7T775ZV5My78stBRFfIoPK8"
    });
    console.log("FCM Token:", token);
    return token;
  } else {
    console.warn("Notification permission denied");
    return null;
  }
};