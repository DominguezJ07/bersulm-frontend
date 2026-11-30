/// <reference types="vite/client" />

declare const __FIREBASE_MESSAGING_CONFIG__: {
  appConfig: import('firebase/app').FirebaseOptions | null
  vapidKey: string
  missingVariables: string[]
}
