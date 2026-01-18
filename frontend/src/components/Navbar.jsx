import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Scan, Layers, Users, BarChart3 } from 'lucide-react';

// Declare NavItem outside the main component to prevent state resets
const NavItem = ({ to, icon, label }) => (
  <NavLink 
    to={to} 
    className={({ isActive }) => 
      `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
        isActive 
          ? 'bg-indigo-50 text-indigo-600' 
          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
      }`
    }
  >
    {icon} {label}
  </NavLink>
);

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-slate-100 z-50">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Scan className="text-white" size={18} />
          </div>
          <span className="font-bold text-slate-900 tracking-tight">CardScan CRM</span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <NavItem to="/analytics" icon={<LayoutGrid size={18}/>} label="Dashboard" />
          <NavItem to="/scan" icon={<Scan size={18}/>} label="Scan Card" />
          <NavItem to="/leads" icon={<Layers size={18}/>} label="Leads" />
          <NavItem to="/contacts" icon={<Users size={18}/>} label="Contacts" />
          <NavItem to="/analytics" icon={<BarChart3 size={18}/>} label="Analytics" />
        </nav>

        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-xs">SC</div>
        </div>
      </div>
    </header>
  );
}