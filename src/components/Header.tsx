import { Camera } from "lucide-react";
import { Link } from "react-router-dom";

export const Header = () => {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 bg-gradient-primary rounded-lg shadow-card transition-transform group-hover:scale-110">
              <Camera className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">FaceIO Attendance</h1>
              <p className="text-xs text-muted-foreground">Biometric Attendance System</p>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-4">
            <Link 
              to="/register-face" 
              className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Register Face
            </Link>
            <Link 
              to="/attendance" 
              className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Attendance
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};
