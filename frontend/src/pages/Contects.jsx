import React, { useState, useEffect } from 'react';
import { Search, MoreVertical, Building2, Mail, Phone, User, Calendar, Tag } from 'lucide-react';
import { API } from '../api';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    API.get('/cards').then(res => setContacts(res.data)).catch(() => {
      // Fallback demo data
      setContacts([
        { _id: '1', name: 'John Anderson', jobTitle: 'VP of Sales', company: 'TechCorp Solutions', email: 'john.anderson@techcorp.com', phone: '+1 (555) 123-4567', status: 'Lead', source: 'Tech Expo 2025', owner: 'Sarah Chen' },
        { _id: '2', name: 'Emily Roberts', jobTitle: 'Marketing Director', company: 'Global Innovations Inc', email: 'e.roberts@globalinnovations.com', phone: '+44 20 7946 0958', status: 'Contact', source: 'Marketing Summit', owner: 'Mike Johnson' }
      ]);
    });
  }, []);

  const filtered = contacts.filter(c => 
    (activeFilter === 'All' || c.status + 's' === activeFilter) &&
    (c.name.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
        <p className="text-slate-500 text-sm">Manage your CRM database</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" placeholder="Search contacts..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg gap-1">
          {['All', 'Leads', 'Contacts', 'Customers'].map(f => (
            <button 
              key={f} onClick={() => setActiveFilter(f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeFilter === f ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(contact => (
          <div key={contact._id} className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md transition-all relative group">
            <button className="absolute top-6 right-6 text-slate-300 hover:text-slate-600"><MoreVertical size={16} /></button>
            <div className="flex gap-4 mb-6">
              <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg">{contact.name[0]}</div>
              <div>
                <h3 className="font-bold text-slate-900 leading-tight">{contact.name}</h3>
                <p className="text-xs text-slate-400 font-medium">{contact.jobTitle}</p>
              </div>
            </div>
            <div className="space-y-3 mb-6 text-sm text-slate-600">
              <div className="flex items-center gap-3"><Building2 size={16} className="text-slate-300" /> {contact.company}</div>
              <div className="flex items-center gap-3"><Mail size={16} className="text-slate-300" /> {contact.email}</div>
              <div className="flex items-center gap-3"><Phone size={16} className="text-slate-300" /> {contact.phone}</div>
            </div>
            <div className="flex gap-2 mb-6">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase">{contact.status}</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-400 border border-slate-100 flex items-center gap-1"><Tag size={10} /> {contact.source}</span>
            </div>
            <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              <span>Owner: <span className="text-slate-600">{contact.owner}</span></span>
              <span>15/12/2025</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}