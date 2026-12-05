importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCdODTSFfJfKV1gm1QO1rEN6kdvY1kZGGY",
  authDomain: "taskaty-3bf30.firebaseapp.com",
  projectId: "taskaty-3bf30",
  storageBucket: "taskaty-3bf30.firebasestorage.app",
  messagingSenderId: "1063305828147",
  appId: "1:1063305828147:web:f5c9bafbcb03ac966fd046"
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "مهمة جديدة – الأنيق";
  const options = {
    body: payload.notification?.body || "لديك مهمة صيانة جديدة",
    silent: false
  };
  self.registration.showNotification(title, options);
});
