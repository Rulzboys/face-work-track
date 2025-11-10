import { useState, useEffect } from "react";
import { useFaceIO } from "../hooks/useFaceIO";
import { db } from "@/firebase/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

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
  const [userId] = useState(`user_${Date.now()}`); // Temporary user ID

  useEffect(() => {
    checkExistingRegistration();
  }, []);

  const checkExistingRegistration = async () => {
    try {
      const q = query(
        collection(db, "face_data"),
        where("user_id", "==", userId)
      );
      const querySnapshot = await getDocs(q);
      setAlreadyRegistered(!querySnapshot.empty);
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
      // FaceIO enrollment with liveness detection
      const userInfo = await enrollFace({
        userId: userId,
        name: userName,
        email: userEmail,
      });

      // Store FaceIO data in Firestore
      const faceDescriptor = {
        faceId: userInfo.facialId,
        timestamp: Date.now(),
      };

      const faceData = {
        user_id: userId,
        name: userName,
        email: userEmail || "",
        face_descriptor: faceDescriptor,
        registered_at: new Date().toISOString(),
      };

      if (alreadyRegistered) {
        // Update existing face data
        const q = query(
          collection(db, "face_data"),
          where("user_id", "==", userId)
        );
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const docRef = doc(db, "face_data", querySnapshot.docs[0].id);
          await updateDoc(docRef, faceData);
        }

        alert("✅ Data wajah Anda telah diperbarui dengan FaceIO.");
      } else {
        // Insert new face data
        await addDoc(collection(db, "face_data"), faceData);
        alert("✅ Wajah Anda telah terdaftar dengan liveness detection.");
      }

      // Store userId in localStorage for demo
      localStorage.setItem("demo_user_id", userId);

      setTimeout(() => {
        window.location.href = "/attendance";
      }, 1500);
    } catch (error) {
      console.error("Registration error:", error);
      alert(error.message || "Gagal mendaftarkan wajah. Silakan coba lagi.");
    } finally {
      setIsRegistering(false);
    }
  };

  if (faceIOLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat FaceIO SDK...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">
              {alreadyRegistered ? "Perbarui Data Wajah" : "Daftarkan Wajah"}
            </h1>
            <p className="text-gray-600 mt-1">
              {alreadyRegistered
                ? "Ambil foto baru untuk memperbarui data wajah Anda"
                : "Isi data dan ambil foto wajah Anda untuk sistem absensi"}
            </p>
          </div>

          <div className="p-6 space-y-6">
            {faceIOError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">{faceIOError}</p>
              </div>
            )}

            {/* Form Input */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  disabled={isRegistering}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email (Opsional)
                </label>
                <input
                  id="email"
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="Masukkan email (opsional)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  disabled={isRegistering}
                />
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                FaceIO Liveness Detection
              </h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Pastikan wajah Anda terlihat jelas</li>
                <li>• Gunakan pencahayaan yang cukup</li>
                <li>• Ikuti instruksi gerakan untuk liveness detection</li>
                <li>• Lepas kacamata atau topi jika diminta</li>
                <li>• Pastikan hanya satu wajah dalam frame</li>
              </ul>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleRegister}
                disabled={isRegistering || !!faceIOError || !userName.trim()}
                className="w-full max-w-md bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {isRegistering ? (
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
                    {alreadyRegistered
                      ? "Update Wajah dengan FaceIO"
                      : "Daftar dengan FaceIO"}
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-gray-500 text-center">
              Sistem menggunakan FaceIO dengan liveness detection untuk keamanan
              maksimal
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterFace;
