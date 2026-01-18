import React from 'react';
import { Star, Mail, Phone, MoreVertical } from 'lucide-react';

const STAGES = ['New Leads', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation'];

export default function Leads() {
  const leads = [
    { id: 1, name: "Emily Roberts", company: "Global Innovations Inc", email: "e.roberts@global.com", phone: "+44 20 7946 0958", score: 50, owner: "Mike Johnson", stage: "Qualified" },
    { id: 2, name: "Robert Williams", company: "Enterprise Solutions Ltd", email: "r.william@ent.com", phone: "+1 (555) 246-8135", score: 45, owner: "Sarah Chen", stage: "Qualified" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lead Management</h1>
        <p className="text-slate-500 text-sm">Track and manage your sales pipeline</p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        {STAGES.map(stage => (
          <div key={stage} className="min-w-[280px] flex-1">
            <div className={`p-4 bg-white border border-slate-100 rounded-t-2xl font-bold text-[11px] uppercase tracking-wider flex justify-between ${stage === 'Qualified' ? 'text-emerald-600' : 'text-slate-500'}`}>
              {stage} <span className="text-slate-300">{leads.filter(l => l.stage === stage).length}</span>
            </div>
            <div className="bg-slate-50/50 p-3 border-x border-b border-slate-100 rounded-b-2xl space-y-3 min-h-[500px]">
              {leads.filter(l => l.stage === stage).map(lead => (
                <div key={lead.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800 text-sm">{lead.name}</h4>
                    <MoreVertical size={14} className="text-slate-300" />
                  </div>
                  <p className="text-[11px] text-slate-400 mb-4">{lead.company}</p>
                  <div className="space-y-2 mb-4 text-[11px] text-slate-500">
                    <div className="flex items-center gap-2"><Mail size={12} /> {lead.email}</div>
                    <div className="flex items-center gap-2"><Phone size={12} /> {lead.phone}</div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-[10px]"><Star size={10} fill="currentColor" /> {lead.score}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lead.owner}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}