import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// ✅ Jangan inisialisasi Firebase di sini lagi
// Sudah dilakukan di firebase/firebaseConfig.ts

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
