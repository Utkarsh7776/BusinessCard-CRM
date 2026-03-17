import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import AuthGuard from "./components/AuthGuard";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Contacts from "./pages/Contacts";
import Leads from "./pages/Leads";
import Scanner from "./pages/Scanner";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Broadcast from "./pages/Broadcast";

function AppContent() {
  const location = useLocation();
  const isPublicPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {!isPublicPage && <Navbar />}
      <main className={!isPublicPage ? "max-w-[1400px] mx-auto px-6 md:px-10 pt-20 mt-16" : ""}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<AuthGuard><Navigate to="/dashboard" /></AuthGuard>} />
          <Route path="/dashboard" element={<AuthGuard><Dashboard /></AuthGuard>} />
          <Route path="/analytics" element={<AuthGuard><Analytics /></AuthGuard>} />
          <Route path="/scan" element={<AuthGuard><Scanner /></AuthGuard>} />
          <Route path="/leads" element={<AuthGuard><Leads /></AuthGuard>} />
          <Route path="/broadcast" element={<AuthGuard><Broadcast /></AuthGuard>} />
          <Route path="/contacts" element={<AuthGuard><Contacts /></AuthGuard>} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}