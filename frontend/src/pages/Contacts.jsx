import React, { useState, useEffect } from 'react';
import { Search, MoreVertical, Building2, Mail, Phone, User, Tag } from 'lucide-react';
import { API } from '../api';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    API.get('/cards').then(res => setContacts(res.data)).catch(() => {
      // Demo fallback to match your exact screenshot UI
      setContacts([
        { _id: '1', name: "John Anderson", jobTitle: "VP of Sales", company: "TechCorp Solutions", email: "john.anderson@techcorp.com", phone: "+1 (555) 123-4567", status: "Lead", source: "Tech Expo 2025", owner: "Sarah Chen", color: "bg-indigo-600" },
        { _id: '2', name: "Emily Roberts", jobTitle: "Marketing Director", company: "Global Innovations Inc", email: "e.roberts@globalinnovations.com", phone: "+44 20 7946 0958", status: "Contact", source: "Marketing Summit", owner: "Mike Johnson", color: "bg-blue-600" },
      ]);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="mt-4">
        <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
        <p className="text-slate-500 text-sm">Manage your CRM database</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Search contacts..." className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm" />
        </div>
        <div className="flex bg-slate-50 p-1 rounded-xl gap-1">
          {['All (8)', 'Leads (4)', 'Contacts (2)', 'Customers (2)'].map(f => (
            <button key={f} onClick={() => setActiveFilter(f)} 
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${f.includes(activeFilter) ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contacts.map(c => (
          <div key={c._id} className="bg-white p-7 rounded-[28px] border border-slate-100 shadow-sm hover:shadow-lg transition-all relative group">
            <button className="absolute top-7 right-7 text-slate-300 hover:text-slate-500"><MoreVertical size={18} /></button>
            <div className="flex gap-5 mb-7">
              <div className={`w-14 h-14 ${c.color || 'bg-indigo-600'} rounded-full flex items-center justify-center text-white font-bold text-xl ring-4 ring-white shadow-lg`}>{c.name[0]}</div>
              <div>
                <h3 className="font-bold text-slate-900 text-[17px]">{c.name}</h3>
                <p className="text-sm font-medium text-slate-400">{c.jobTitle}</p>
              </div>
            </div>
            <div className="space-y-3.5 mb-7 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-3.5"><Building2 size={16} className="text-slate-300" /> {c.company}</div>
              <div className="flex items-center gap-3.5"><Mail size={16} className="text-slate-300" /> {c.email}</div>
              <div className="flex items-center gap-3.5"><Phone size={16} className="text-slate-300" /> {c.phone}</div>
            </div>
            <div className="flex gap-2 mb-7">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase">{c.status}</span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-50 text-slate-400 border border-slate-100 flex items-center gap-1.5"><Tag size={10} /> {c.source}</span>
            </div>
            <div className="pt-6 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-bold uppercase tracking-widest">
              <span>Owner: <span className="text-slate-600">{c.owner}</span></span>
              <span>15/12/2025</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}