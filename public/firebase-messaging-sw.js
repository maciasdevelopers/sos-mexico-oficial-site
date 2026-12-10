// Importa Firebase compat
importScripts('https://www.gstatic.com/firebasejs/10.1.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.1.0/firebase-messaging-compat.js');

// Inicializa Firebase
firebase.initializeApp({
  apiKey: "AIzaSyA4x5i91P9mcof5lufn3oqYhHj_I3K09g75007614",
  authDomain: "sosmexico-b2eb5.firebaseapp.com",
  projectId: "sosmexico-b2eb5",
  storageBucket: "sosmexico-b2eb5.appspot.com",
  messagingSenderId: "651243624052",
  appId: "1:651243624052:web:957bf43478850de5e26321"
});

// Obtén instancia de Messaging
const messaging = firebase.messaging();

// Handler de mensajes en segundo plano
messaging.onBackgroundMessage((payload) => {
  //console.log('[SW] Mensaje recibido en segundo plano:', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icono.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
