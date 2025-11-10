import { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  AlertCircle,
  LogIn,
  LogOut,
  Eye,
} from "lucide-react";

// Mock useFaceIO hook untuk demo
const useFaceIO = () => ({
  authenticateFace: async () => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return { facialId: `face_${Date.now()}` };
  },
  isLoading: false,
  error: null,
});

// Mock Firebase functions
const mockCheckFaceRegistration = async (userId) => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return true; // Untuk demo, anggap sudah terdaftar
};

const mockRecordAttendance = async (data) => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return { success: true };
};

const Attendance = () => {
  const {
    authenticateFace,
    isLoading: faceIOLoading,
    error: faceIOError,
  } = useFaceIO();
  const [isProcessing, setIsProcessing] = useState(false);
  const [faceRegistered, setFaceRegistered] = useState(null);
  const [attendanceType, setAttendanceType] = useState("check-in");
  const [userId] = useState(`user_${Date.now()}`);

  const checkFaceRegistration = useCallback(async () => {
    if (!userId) return;

    try {
      const isRegistered = await mockCheckFaceRegistration(userId);
      setFaceRegistered(isRegistered);
    } catch (err) {
      console.error("Error checking face registration:", err);
      setFaceRegistered(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      checkFaceRegistration();
    }
  }, [userId, checkFaceRegistration]);

  const handleAttendance = async () => {
    if (!userId) {
      alert("User ID tidak ditemukan. Silakan daftar wajah terlebih dahulu.");
      return;
    }

    setIsProcessing(true);

    try {
      const userData = await authenticateFace();

      if (!userData || !userData.facialId) {
        throw new Error("Data wajah tidak valid dari FaceIO");
      }

      await mockRecordAttendance({
        user_id: userId,
        status: attendanceType,
        timestamp: new Date().toISOString(),
      });

      alert(
        `✅ ${
          attendanceType === "check-in" ? "Check-in" : "Check-out"
        } telah tercatat dengan FaceIO!`
      );

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1500);
    } catch (error) {
      console.error("Attendance error:", error);
      alert(error.message || "Gagal mencatat absensi. Silakan coba lagi.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Loading state
  if (faceRegistered === null || faceIOLoading) {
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

  // Not registered
  if (!faceRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-slate-200">
          <div className="rounded-full bg-red-100 w-20 h-20 flex items-center justify-center mb-6 mx-auto">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-3">
            Wajah Belum Terdaftar
          </h2>
          <p className="text-center text-slate-600 mb-8 text-lg">
            Anda perlu mendaftarkan wajah terlebih dahulu sebelum melakukan
            absensi.
          </p>
          <div className="space-y-3">
            <button
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold px-6 py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              onClick={() => (window.location.href = "/register-face")}
            >
              <Camera className="w-5 h-5" />
              Daftar Wajah Sekarang
            </button>
            <button
              className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-6 py-4 rounded-xl transition-all"
              onClick={() => (window.location.href = "/")}
            >
              Kembali ke Dashboard
            </button>
          </div>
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
                  <Eye className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">
                    Absensi Kehadiran
                  </h1>
                </div>
              </div>
              <p className="text-blue-100 text-lg">
                Scan wajah Anda untuk mencatat kehadiran dengan FaceIO
              </p>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {/* Error Message */}
            {faceIOError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  <p className="text-red-800">{faceIOError}</p>
                </div>
              </div>
            )}

            {/* Radio Group for Attendance Type */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Pilih Jenis Absensi
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`relative flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                    attendanceType === "check-in"
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-slate-300 hover:border-slate-400 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="attendance"
                    value="check-in"
                    checked={attendanceType === "check-in"}
                    onChange={(e) => setAttendanceType(e.target.value)}
                    className="w-5 h-5 text-blue-600"
                  />
                  <div className="ml-4 flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        attendanceType === "check-in"
                          ? "bg-blue-600"
                          : "bg-slate-200"
                      }`}
                    >
                      <LogIn
                        className={`w-5 h-5 ${
                          attendanceType === "check-in"
                            ? "text-white"
                            : "text-slate-600"
                        }`}
                      />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">
                        Check-in
                      </span>
                      <span className="text-sm text-slate-600">
                        Absen Masuk
                      </span>
                    </div>
                  </div>
                </label>

                <label
                  className={`relative flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                    attendanceType === "check-out"
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-slate-300 hover:border-slate-400 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="attendance"
                    value="check-out"
                    checked={attendanceType === "check-out"}
                    onChange={(e) => setAttendanceType(e.target.value)}
                    className="w-5 h-5 text-blue-600"
                  />
                  <div className="ml-4 flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        attendanceType === "check-out"
                          ? "bg-blue-600"
                          : "bg-slate-200"
                      }`}
                    >
                      <LogOut
                        className={`w-5 h-5 ${
                          attendanceType === "check-out"
                            ? "text-white"
                            : "text-slate-600"
                        }`}
                      />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">
                        Check-out
                      </span>
                      <span className="text-sm text-slate-600">
                        Absen Keluar
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-3 text-lg">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                FaceIO Authentication
              </h3>
              <ul className="space-y-3 text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>Klik tombol di bawah untuk memulai scan wajah</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>
                    Pastikan wajah Anda terlihat jelas dan pencahayaan cukup
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>
                    Ikuti instruksi liveness detection untuk verifikasi
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span>
                    Sistem akan otomatis mencatat absensi setelah verifikasi
                  </span>
                </li>
              </ul>
            </div>

            {/* Scan Button */}
            <div className="flex justify-center pt-4">
              <button
                onClick={handleAttendance}
                disabled={isProcessing || !!faceIOError}
                className="w-full max-w-md bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed text-white font-bold px-8 py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-3 text-lg"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-3 border-white border-t-transparent"></div>
                    <span>Memproses FaceIO...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-6 h-6" />
                    <span>Scan Wajah untuk Absensi</span>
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
            Absensi Anda akan tercatat secara otomatis setelah verifikasi wajah
            berhasil
          </p>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return <Attendance />;
}
