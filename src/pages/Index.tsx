import { Button } from "@/components/ui/button";
import { Camera, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center animate-fade-in">
        {/* Logo */}
        <div className="mb-8">
          <img src="/icon.ico" alt="Logo" className="w-24 h-24 mx-auto" />
        </div>

        {/* Ucapan Selamat Datang */}
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-12">
          Selamat Datang
        </h1>

        {/* Tombol */}
        <div className="flex flex-col gap-4">
          <Button
            onClick={() => navigate("/register-face")}
            size="lg"
            className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-green-500 hover:to-green-600 active:from-green-600 active:to-green-700 text-white transition-all duration-300 shadow-card hover:shadow-lg"
          >
            <Camera className="w-5 h-5 mr-2" />
            Register Face
          </Button>

          <Button
            onClick={() => navigate("/attendance")}
            size="lg"
            className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-green-500 hover:to-green-600 active:from-green-600 active:to-green-700 text-white transition-all duration-300 shadow-card hover:shadow-lg"
          >
            <Clock className="w-5 h-5 mr-2" />
            Absensi
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
