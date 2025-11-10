import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInWithCustomToken } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration (gunakan project yang sama dengan Flutter)
const firebaseConfig = {
  web: {
    apiKey: "AIzaSyCkEc6KkDYAznNdDOSZp5kpswEgrH-LzCo",
    authDomain: "manifest-woods-456602-v9.firebaseapp.com",
    projectId: "manifest-woods-456602-v9",
    storageBucket: "manifest-woods-456602-v9.firebasestorage.app",
    messagingSenderId: "431830790101",
    appId: "1:431830790101:web:3fe24c17d5055321e6975c",
    measurementId: "G-Z2B2GXCK8J",
  },
  // konfigurasi platform lain boleh tetap disimpan, tapi tidak dipakai langsung di web
};

// Gunakan konfigurasi web secara default
const currentConfig = firebaseConfig.web;

// ✅ Cek apakah Firebase sudah pernah diinisialisasi
const app = getApps().length > 0 ? getApp() : initializeApp(currentConfig);

// Inisialisasi modul Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);

// Fungsi untuk login dengan token dari Flutter
export const signInWithToken = async (token: string) => {
  try {
    const userCredential = await signInWithCustomToken(auth, token);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error("Error signing in with custom token:", error);
    return { success: false, error };
  }
};

// Export juga kalau nanti butuh
export { firebaseConfig, app };
