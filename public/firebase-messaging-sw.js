/* global firebase, importScripts */

const firebaseConfig = /* firebase-config */ null

if (firebaseConfig) {
  importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js')
  importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js')
  firebase.initializeApp(firebaseConfig)

  firebase.messaging().onBackgroundMessage((payload) => {
    // Firebase muestra automáticamente los mensajes con notification.
    if (payload.notification) return

    return self.registration.showNotification(payload.data?.title || 'BERSULM', {
      body: payload.data?.body || '',
      tag: 'bersulm-notification',
    })
  })
}
