import { useState, useEffect, useCallback } from "react";
import { useFaceIO } from "../hooks/useFaceIO";
import { db } from "@/firebase/firebaseConfig";
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";

// Type definitions
interface FaceDescriptor {
  faceId?: string;
  [key: string]: any;
}

interface FaceData {
  face_descriptor: FaceDescriptor | null;
  user_id: string;
  name: string;
}

const Attendance = () => {
  const {
    authenticateFace,
    isLoading: faceIOLoading,
    error: faceIOError,
  } = useFaceIO();
  const [isProcessing, setIsProcessing] = useState(false);
  const [faceRegistered, setFaceRegistered] = useState<boolean | null>(null);
  const [attendanceType, setAttendanceType] = useState<
    "check-in" | "check-out"
  >("check-in");
  const [userId] = useState(
    localStorage.getItem("demo_user_id") || `user_${Date.now()}`
  );

  const checkFaceRegistration = useCallback(async () => {
    if (!userId) return;

    try {
      const q = query(
        collection(db, "face_data"),
        where("user_id", "==", userId)
      );
      const querySnapshot = await getDocs(q);

      setFaceRegistered(!querySnapshot.empty);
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
      // FaceIO authentication
      const userData = await authenticateFace();

      if (!userData || !userData.facialId) {
        throw new Error("Data wajah tidak valid dari FaceIO");
      }

      // Verify the facialId matches our stored data
      const q = query(
        collection(db, "face_data"),
        where("user_id", "==", userId)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error("Data wajah tidak ditemukan di database");
      }

      const faceData = querySnapshot.docs[0].data() as FaceData;

      if (!faceData.face_descriptor) {
        throw new Error("Descriptor wajah tidak valid");
      }

      const storedFaceId = faceData.face_descriptor.faceId;

      if (!storedFaceId) {
        throw new Error("Face ID tidak ditemukan dalam database");
      }

      // Safe comparison
      if (storedFaceId !== userData.facialId) {
        alert(
          "❌ Wajah yang terdeteksi tidak cocok dengan data yang terdaftar."
        );
        return;
      }

      // Record attendance
      await addDoc(collection(db, "attendance"), {
        user_id: userId,
        user_name: faceData.name,
        status: attendanceType,
        timestamp: new Date().toISOString(),
        created_at: new Date(),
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat FaceIO SDK...</p>
        </div>
      </div>
    );
  }

  // Not registered
  if (!faceRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="rounded-full bg-red-100 w-16 h-16 flex items-center justify-center mb-4 mx-auto">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
            Wajah Belum Terdaftar
          </h2>
          <p className="text-center text-gray-600 mb-6">
            Anda perlu mendaftarkan wajah terlebih dahulu sebelum melakukan
            absensi.
          </p>
          <div className="space-y-3">
            <button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              onClick={() => (window.location.href = "/register-face")}
            >
              Daftar Wajah Sekarang
            </button>
            <button
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-6 py-3 rounded-lg transition-colors"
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <button
          onClick={() => window.history.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Kembali
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Absen Sekarang</h1>
            <p className="text-gray-600 mt-1">
              Scan wajah Anda untuk mencatat kehadiran
            </p>
          </div>

          <div className="p-6 space-y-6">
            {faceIOError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">{faceIOError}</p>
              </div>
            )}

            {/* Radio Group for Attendance Type */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Jenis Absensi
              </label>
              <div className="flex gap-4">
                <label
                  className={`flex-1 flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    attendanceType === "check-in"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="attendance"
                    value="check-in"
                    checked={attendanceType === "check-in"}
                    onChange={(e) =>
                      setAttendanceType(
                        e.target.value as "check-in" | "check-out"
                      )
                    }
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="font-medium text-gray-900">
                    Check-in (Masuk)
                  </span>
                </label>
                <label
                  className={`flex-1 flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    attendanceType === "check-out"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="attendance"
                    value="check-out"
                    checked={attendanceType === "check-out"}
                    onChange={(e) =>
                      setAttendanceType(
                        e.target.value as "check-in" | "check-out"
                      )
                    }
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="font-medium text-gray-900">
                    Check-out (Keluar)
                  </span>
                </label>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                FaceIO Authentication
              </h3>
              <p className="text-sm text-gray-700">
                Klik tombol di bawah untuk memulai scan wajah dengan liveness
                detection
              </p>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleAttendance}
                disabled={isProcessing || !!faceIOError}
                className="w-full max-w-md bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Memproses FaceIO...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    Scan Wajah untuk Absensi
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-gray-500 text-center">
              Sistem menggunakan FaceIO dengan liveness detection untuk
              verifikasi keamanan
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
