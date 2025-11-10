import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import RegisterFace from "./pages/RegisterFace";
import Attendance from "./pages/Attendance";
import NotFound from "./pages/NotFound";

// ✅ Import Firebase Auth untuk login otomatis dari Flutter
import { getAuth, signInWithCustomToken } from "firebase/auth";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Cek apakah ada token Firebase yang dikirim dari Flutter
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      const auth = getAuth();
      signInWithCustomToken(auth, token)
        .then(() => console.log("✅ User berhasil login dari Flutter!"))
        .catch((err) => console.error("❌ Gagal login:", err));
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/register-face" element={<RegisterFace />} />
            <Route path="/attendance" element={<Attendance />} />
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
