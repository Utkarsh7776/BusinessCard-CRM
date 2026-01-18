import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Analytics from "./pages/Analytics";
import Contacts from "./pages/Contacts";
import Leads from "./pages/Leads";
import Scanner from "./pages/Scanner";
export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <main className="max-w-[1400px] mx-auto p-6 md:p-10">
          <Routes>
            <Route path="/" element={<Navigate to="/analytics" />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/dashboard" element={<Navigate to="/analytics" />} />
            <Route path="/scan" element={<Scanner />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/contacts" element={<Contacts />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}