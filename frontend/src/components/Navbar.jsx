import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, Scan, Layers, Users, BarChart3, Menu, X, LogOut, Megaphone } from 'lucide-react';
import logo from '../assets/refactorq-logo-560dcc15.png';

const NavItem = ({ to, icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${isActive
        ? 'bg-indigo-50 text-indigo-600'
        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
      }`
    }
  >
    {icon} {label}
  </NavLink>
);


export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");
    navigate("/login");
  };

  const user = JSON.parse(localStorage.getItem("crm_user") || "{}");
  const initials = user?.email ? user.email[0].toUpperCase() : "U";

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-slate-100 z-50">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
        <NavLink to="/dashboard" className="flex items-center">
          <img src={logo} alt="RefactorQ" className="h-8 md:h-10 w-auto object-contain" />
        </NavLink>

        {/* Desktop Menu - Hidden below 480px */}
        <nav className="hidden min-[481px]:flex items-center gap-1">
          <NavItem to="/dashboard" icon={<LayoutGrid size={18} />} label="Dashboard" />
          <NavItem to="/scan" icon={<Scan size={18} />} label="Scan Card" />
          <NavItem to="/leads" icon={<Layers size={18} />} label="Leads" />
          <NavItem to="/broadcast" icon={<Megaphone size={18} />} label="Broadcast" />
          <NavItem to="/contacts" icon={<Users size={18} />} label="Contacts" />
          <NavItem to="/analytics" icon={<BarChart3 size={18} />} label="Analytics" />
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Desktop Profile Dropdown */}
          <div className="relative hidden min-[481px]:block">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-xs focus:outline-none ring-2 ring-transparent hover:ring-indigo-300 transition-all select-none cursor-pointer"
            >
              {initials}
            </button>

            {isProfileOpen && (
              <>
                <div className="fixed inset-0 z-40 bg-transparent cursor-default" onClick={() => setIsProfileOpen(false)} />
                <div className="absolute right-0 top-12 w-64 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                  <div className="p-6 bg-gradient-to-b from-indigo-50/80 to-white flex flex-col items-center">
                    <img src={logo} alt="RefactorQ" className="h-6 mb-5 object-contain opacity-80" />
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-2xl mb-3 shadow-md ring-4 ring-indigo-50">
                      {initials}
                    </div>
                    <p className="font-bold text-slate-800 text-sm w-full text-center truncate px-2">{user?.email || "User"}</p>
                    <span className="mt-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-bold tracking-wider uppercase">CRM Account</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="hidden min-[481px]:flex items-center gap-1 px-3 py-2 text-sm font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>

          {/* Mobile Toggler - Visible at 480px and below */}
          <button
            onClick={toggleMenu}
            className="min-[481px]:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="min-[481px]:hidden bg-white border-b border-slate-100 py-4 px-6 space-y-2 animate-in slide-in-from-top duration-300">
          <NavItem to="/dashboard" icon={<LayoutGrid size={18} />} label="Dashboard" onClick={closeMenu} />
          <NavItem to="/scan" icon={<Scan size={18} />} label="Scan Card" onClick={closeMenu} />
          <NavItem to="/leads" icon={<Layers size={18} />} label="Leads" onClick={closeMenu} />
          <NavItem to="/broadcast" icon={<Megaphone size={18} />} label="Broadcast" onClick={closeMenu} />
          <NavItem to="/contacts" icon={<Users size={18} />} label="Contacts" onClick={closeMenu} />
          <NavItem to="/analytics" icon={<BarChart3 size={18} />} label="Analytics" onClick={closeMenu} />
          <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-xs">{initials}</div>
              <span className="text-sm font-semibold text-slate-700">{user?.email || "User"}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-700"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}