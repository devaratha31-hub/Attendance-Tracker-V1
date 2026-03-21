importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCIvf0p_-gT71B9kVEOY9u5Puh9bZ88qds",
  authDomain: "attendancetracker-9e06f.firebaseapp.com",
  projectId: "attendancetracker-9e06f",
  storageBucket: "attendancetracker-9e06f.firebasestorage.app",
  messagingSenderId: "429123437832",
  appId: "1:429123437832:web:3d4eb3c5239f52bb8c18bd"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/logo.png'
  });
});