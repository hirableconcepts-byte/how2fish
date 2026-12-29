// How2Fish website settings.
// Paste your own values in the quotes below (see README.md for where to find each one).
// These values are safe to be public: Firebase and Cloudinary protect your data with
// the rules in firestore.rules and the upload preset settings.
window.H2F_CONFIG = {
  // Firebase: Project settings > General > Your apps > Web app > "firebaseConfig"
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  // Cloudinary: Dashboard shows your "Cloud name".
  // Settings > Upload > Upload presets > Add preset, Signing mode "Unsigned".
  cloudinary: {
    cloudName: "",
    uploadPreset: ""
  },
  // AI model used for skill checks, photo checks and video tags (Firebase AI Logic, Gemini).
  aiModel: "gemini-3.5-flash-lite",
  // Language for voice typing.
  speechLang: "en-NG"
};
