import { useEffect, useState } from "react";

const FACEIO_APP_ID = "fioa649e"; // Public ID kamu

interface FaceIOInstance {
  enroll: (options?: any) => Promise<any>;
  authenticate: (options?: any) => Promise<any>;
  restartSession: () => void;
}

declare global {
  interface Window {
    faceIO: any;
    faceio: FaceIOInstance;
  }
}

export const useFaceIO = () => {
  const [faceio, setFaceio] = useState<FaceIOInstance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeFaceIO = async () => {
      try {
        // Tunggu instance global faceio dari index.html
        let attempts = 0;
        while (typeof window.faceio === "undefined" && attempts < 40) {
          await new Promise((r) => setTimeout(r, 500));
          attempts++;
        }

        if (typeof window.faceio === "undefined") {
          throw new Error("FaceIO SDK tidak berhasil dimuat (timeout).");
        }

        // Gunakan instance yang sudah dibuat di index.html
        setFaceio(window.faceio);
        setIsLoading(false);
        console.log("✅ FaceIO siap:", FACEIO_APP_ID);
      } catch (err: any) {
        console.error("❌ FaceIO error:", err);
        setError(err.message || "Gagal inisialisasi FaceIO.");
        setIsLoading(false);
      }
    };

    initializeFaceIO();
  }, []);

  const enrollFace = async (payload?: any) => {
    if (!faceio) throw new Error("FaceIO belum siap. Tunggu sebentar...");

    try {
      const userInfo = await faceio.enroll({
        locale: "id",
        payload,
      });

      console.log("✅ Enrollment berhasil:", userInfo);
      return userInfo;
    } catch (err: any) {
      console.error("❌ Enrollment error:", err);

      // Log seluruh error object untuk debugging
      console.log("Error object:", JSON.stringify(err, null, 2));

      // Cek berbagai kemungkinan properti error dari FaceIO
      const errorCode =
        err.code || err.errCode || err.errorCode || err.fioErrCode;
      const errorMessage = err.message || err.errorMessage || err.msg;

      // Jika ada error code, gunakan handleFaceIOError
      if (errorCode !== undefined) {
        throw new Error(handleFaceIOError(errorCode));
      }

      // Jika ada error message dari FaceIO
      if (errorMessage) {
        throw new Error(errorMessage);
      }

      // Fallback untuk error yang tidak dikenal
      throw new Error(
        "Gagal mendaftarkan wajah. Pastikan wajah terlihat jelas dan ikuti instruksi di layar."
      );
    }
  };

  const authenticateFace = async () => {
    if (!faceio) throw new Error("FaceIO belum siap. Tunggu sebentar...");

    try {
      const userData = await faceio.authenticate({
        locale: "id",
      });

      console.log("✅ Authentication berhasil:", userData);
      return userData;
    } catch (err: any) {
      console.error("❌ Authentication error:", err);

      // Log seluruh error object untuk debugging
      console.log("Error object:", JSON.stringify(err, null, 2));

      // Cek berbagai kemungkinan properti error dari FaceIO
      const errorCode =
        err.code || err.errCode || err.errorCode || err.fioErrCode;
      const errorMessage = err.message || err.errorMessage || err.msg;

      // Jika ada error code, gunakan handleFaceIOError
      if (errorCode !== undefined) {
        throw new Error(handleFaceIOError(errorCode));
      }

      // Jika ada error message dari FaceIO
      if (errorMessage) {
        throw new Error(errorMessage);
      }

      // Fallback untuk error yang tidak dikenal
      throw new Error("Gagal mengenali wajah. Silakan coba lagi.");
    }
  };

  const handleFaceIOError = (code: number): string => {
    const errors: Record<number, string> = {
      1: "Akses kamera ditolak. Izinkan akses kamera di browser Anda.",
      2: "Kamera tidak ditemukan. Pastikan perangkat memiliki kamera.",
      3: "Timeout. Proses terlalu lama, silakan coba lagi.",
      4: "Wajah tidak terdeteksi. Posisikan wajah di tengah frame.",
      5: "Terlalu banyak wajah di frame. Pastikan hanya satu orang.",
      6: "Liveness detection gagal. Ikuti instruksi gerakan dengan benar.",
      7: "Wajah tidak terdaftar. Daftar wajah terlebih dahulu.",
      8: "Sesi timeout. Silakan coba lagi.",
      9: "Wajah sudah terdaftar di akun lain.",
      10: "Operasi dibatalkan oleh pengguna.",
      11: "PIN Code salah.",
    };
    return (
      errors[code] ||
      `Kesalahan tidak dikenal (kode: ${code}). Silakan coba lagi.`
    );
  };

  return {
    faceio,
    isLoading,
    error,
    enrollFace,
    authenticateFace,
  };
};
