import { useState, useEffect } from "react";
import { ArrowLeft, Camera, CheckCircle, AlertCircle } from "lucide-react";

// Mock useFaceIO hook untuk demo
const useFaceIO = () => ({
  enrollFace: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return { facialId: `face_${Date.now()}` };
  },
  isLoading: false,
  error: null,
});

const RegisterFace = () => {
  const {
    enrollFace,
    isLoading: faceIOLoading,
    error: faceIOError,
  } = useFaceIO();
  const [isRegistering, setIsRegistering] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userId] = useState(`user_${Date.now()}`);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    checkExistingRegistration();
  }, []);

  const checkExistingRegistration = async () => {
    try {
      // Mock check - replace with actual Firebase query
      const registered = false; // Removed localStorage check
      setAlreadyRegistered(registered);
    } catch (error) {
      console.error("Error checking registration:", error);
    }
  };

  const handleRegister = async () => {
    if (!userName.trim()) {
      alert("Nama harus diisi!");
      return;
    }

    setIsRegistering(true);

    try {
      const userInfo = await enrollFace({
        userId: userId,
        name: userName,
        email: userEmail,
      });

      // Mock Firebase save (localStorage removed)
      setShowSuccess(true);
      setTimeout(() => {
        window.location.href = "/attendance";
      }, 2000);
    } catch (error) {
      console.error("Registration error:", error);
      alert(error.message || "Gagal mendaftarkan wajah. Silakan coba lagi.");
    } finally {
      setIsRegistering(false);
    }
  };

  if (faceIOLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-6 text-slate-600 font-medium">
            Memuat FaceIO SDK...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Kembali</span>
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 transition-colors duration-300">
          {/* Header Section */}
          <div className="relative bg-gradient-to-r from-blue-600 to-blue-700 p-8">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Camera className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">
                    {alreadyRegistered
                      ? "Perbarui Data Wajah"
                      : "Daftarkan Wajah"}
                  </h1>
                </div>
              </div>
              <p className="text-blue-100 text-lg">
                {alreadyRegistered
                  ? "Ambil foto baru untuk memperbarui data wajah Anda"
                  : "Isi data dan ambil foto wajah Anda untuk sistem absensi"}
              </p>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {/* Success Message */}
            {showSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 animate-in fade-in slide-in-from-top-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                  <div>
                    <p className="text-emerald-800 font-semibold">Berhasil!</p>
                    <p className="text-emerald-700 text-sm">
                      Mengalihkan ke halaman absensi...
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {faceIOError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  <p className="text-red-800">{faceIOError}</p>
                </div>
              </div>
            )}

            {/* Form Input */}
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-900 placeholder:text-slate-400"
                  disabled={isRegistering}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Email (Opsional)
                </label>
                <input
                  id="email"
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="contoh@email.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-900 placeholder:text-slate-400"
                  disabled={isRegistering}
                />
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-3 text-lg">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                FaceIO Liveness Detection
              </h3>
              <ul className="space-y-3 text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>
                    Pastikan wajah Anda terlihat jelas di tengah frame
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>Gunakan pencahayaan yang cukup dan merata</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>Ikuti instruksi gerakan untuk liveness detection</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>Lepas kacamata atau topi jika diminta</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>Pastikan hanya satu wajah dalam frame kamera</span>
                </li>
              </ul>
            </div>

            {/* Register Button */}
            <div className="flex justify-center pt-4">
              <button
                onClick={handleRegister}
                disabled={isRegistering || !!faceIOError || !userName.trim()}
                className="w-full max-w-md bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed text-white font-bold px-8 py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-3 text-lg"
              >
                {isRegistering ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-3 border-white border-t-transparent"></div>
                    <span>Memproses FaceIO...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-6 h-6" />
                    <span>
                      {alreadyRegistered
                        ? "Update Wajah dengan FaceIO"
                        : "Daftar dengan FaceIO"}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Footer Text */}
            <div className="text-center pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Sistem menggunakan FaceIO dengan liveness detection untuk
                keamanan maksimal
              </p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Data wajah Anda akan dienkripsi dan disimpan dengan aman
          </p>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  return <RegisterFace />;
}
