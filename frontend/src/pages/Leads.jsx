import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, Target, BarChart3, Search, Mail, Phone, Star, MoreVertical, Edit2, Trash2, X, MapPin } from 'lucide-react';
import { API } from '../api';

const STAGES = ['New Leads', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];

const stageMapping = {
  'Not Contacted': 'New Leads',
  'Contacted': 'Contacted',
  'In Progress': 'Qualified',
  'Closed': 'Qualified'
};

const reverseStageMapping = {
  'New Leads': 'Not Contacted',
  'Contacted': 'Contacted',
  'Qualified': 'In Progress',
  'Proposal Sent': 'In Progress',
  'Negotiation': 'In Progress',
  'Won': 'Closed',
  'Lost': 'Closed'
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [view, setView] = useState('pipeline');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(null);
  const [editingLead, setEditingLead] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchLeads = () => {
    API.get('/leads').then(res => setLeads(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Stats
  const stats = {
    total: leads.length,
    active: leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length,
    won: leads.filter(l => l.stage === 'Won').length,
    lost: leads.filter(l => l.stage === 'Lost').length,
    conversionRate: leads.length > 0 ? ((leads.filter(l => l.stage === 'Won').length / leads.length) * 100).toFixed(1) : 0
  };

  const filteredLeads = leads.filter(l => {
    const searchLow = searchQuery.toLowerCase();
    return !searchLow || (
      l.name?.toLowerCase().includes(searchLow) ||
      l.company?.toLowerCase().includes(searchLow) ||
      l.email?.toLowerCase().includes(searchLow)
    );
  });

  const getLeadsByStage = (stage) => {
    return filteredLeads.filter(l => {
      // Prioritize explicit stage if it exists, otherwise fall back to status mapping
      if (l.stage) return l.stage === stage;
      const mappedStage = stageMapping[l.status] || 'New Leads';
      return mappedStage === stage;
    });
  };

  const handleEdit = (lead) => {
    setEditingLead(lead._id);
    setEditForm({ ...lead });
    setMenuOpen(null);
  };

  const handleSave = async () => {
    try {
      await API.put(`/leads/${editingLead}`, editForm);
      setEditingLead(null);
      fetchLeads();
    } catch {
      alert('Failed to save changes');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await API.delete(`/leads/${id}`);
      setMenuOpen(null);
      fetchLeads();
    } catch {
      alert('Failed to delete lead');
    }
  };

  const handleDragStart = (e, lead) => {
    e.dataTransfer.setData('leadId', lead._id);
  };

  const handleDrop = async (e, newStage) => {
    const leadId = e.dataTransfer.getData('leadId');
    const newStatus = reverseStageMapping[newStage] || 'Not Contacted';
    try {
      await API.put(`/leads/${leadId}`, { status: newStatus, stage: newStage });
      fetchLeads();
    } catch {
      console.error('Failed to update stage');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const stageColors = {
    'New Leads': 'text-indigo-600',
    'Contacted': 'text-blue-600',
    'Qualified': 'text-emerald-600',
    'Proposal Sent': 'text-orange-600',
    'Negotiation': 'text-purple-600',
    'Won': 'text-green-600',
    'Lost': 'text-red-600'
  };

  const columnStyles = {
    'New Leads': 'bg-indigo-50/50 border-indigo-100',
    'Contacted': 'bg-blue-50/50 border-blue-100',
    'Qualified': 'bg-emerald-50/50 border-emerald-100',
    'Proposal Sent': 'bg-orange-50/50 border-orange-100',
    'Negotiation': 'bg-purple-50/50 border-purple-100',
    'Won': 'bg-green-50 border-green-200',
    'Lost': 'bg-red-50 border-red-200'
  };



  return (
    <div className="relative space-y-6">
      {/* Menu Backdrop - Closes menu when clicking outside */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[5] bg-transparent"
          onClick={() => setMenuOpen(null)}
        />
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lead Management</h1>
        <p className="text-slate-500 text-sm">Track and manage your sales pipeline</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon={<Users size={20} className="text-indigo-600" />} iconBg="bg-indigo-100" label="Total Leads" value={stats.total} />
        <StatCard icon={<TrendingUp size={20} className="text-blue-600" />} iconBg="bg-blue-100" label="Active Leads" value={stats.active} />
        <StatCard icon={<Target size={20} className="text-green-600" />} iconBg="bg-green-100" label="Won" value={stats.won} />
        <StatCard icon={<X size={20} className="text-red-600" />} iconBg="bg-red-100" label="Lost" value={stats.lost} />
        <StatCard icon={<BarChart3 size={20} className="text-purple-600" />} iconBg="bg-purple-100" label="Win Rate" value={`${stats.conversionRate}%`} />
      </div>

      {/* Search and View Toggle */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm border border-slate-200"
          />
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setView('pipeline')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'pipeline' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}
          >
            Pipeline View
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'list' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}
          >
            List View
          </button>
        </div>
      </div>

      {/* Pipeline View */}
      {view === 'pipeline' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(stage => {
            const stageLeads = getLeadsByStage(stage);
            return (
              <div
                key={stage}
                className="min-w-[240px] flex-1"
                onDrop={(e) => handleDrop(e, stage)}
                onDragOver={handleDragOver}
              >
                {/* Stage Header */}
                <div className={`flex justify-between items-center mb-3 ${stageColors[stage]}`}>
                  <span className="font-semibold text-sm">{stage}</span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-bold">{stageLeads.length}</span>
                </div>

                {/* Lead Cards */}
                <div className={`space-y-3 min-h-[400px] p-3 rounded-xl border ${columnStyles[stage] || 'bg-slate-50 border-slate-100'}`}>
                  {stageLeads.length > 0 ? stageLeads.map(lead => (
                    <div
                      key={lead._id}
                      className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-grab"
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead)}
                    >
                      <div className="flex justify-between items-start mb-2 relative">
                        <div>
                          <h4 className="font-semibold text-slate-800 text-sm">{lead.name}</h4>
                          <p className="text-[11px] text-indigo-500 font-bold capitalize">{lead.jobTitle}</p>
                          <p className="text-[10px] text-slate-400">{lead.company}</p>
                        </div>
                        <button onClick={() => setMenuOpen(menuOpen === lead._id ? null : lead._id)}>
                          <MoreVertical size={14} className="text-slate-300 hover:text-slate-500" />
                        </button>

                        {menuOpen === lead._id && (
                          <div className="absolute right-0 top-6 w-32 bg-white border border-slate-100 rounded-xl shadow-lg z-10">
                            <button onClick={() => handleEdit(lead)} className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 rounded-t-xl">
                              <Edit2 size={12} /> Edit
                            </button>
                            <button onClick={() => handleDelete(lead._id)} className="w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 rounded-b-xl">
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 mb-3 text-xs text-slate-500">
                        <a href={`mailto:${lead.email}`} className="flex items-center gap-2 hover:text-indigo-600 transition-colors">
                          <Mail size={11} /> {lead.email}
                        </a>
                        <a href={`tel:${lead.phone}`} className="flex items-center gap-2 hover:text-indigo-600 transition-colors">
                          <Phone size={11} /> {lead.phone}
                        </a>
                        {lead.address && (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.address)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 hover:text-indigo-600 transition-colors"
                          >
                            <MapPin size={11} /> <span className="line-clamp-1">{lead.address}</span>
                          </a>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                        <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                          <Star size={10} fill="currentColor" /> {lead.score || 50}
                        </div>
                        <span className="text-[10px] text-slate-400">{lead.field || 'No Event'}</span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-50 space-y-1 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                        <div className="flex justify-between">
                          <span>Owner: <span className="text-slate-600 normal-case">{lead.assignedTo || 'Unassigned'}</span></span>
                        </div>
                        <div className="flex justify-between">
                          <span>Added: <span className="text-slate-600 normal-case">{lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : 'N/A'}</span></span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider">Generated by:</span>
                          <span className="text-[9px] text-indigo-600 normal-case font-semibold truncate">
                            {lead.owner?.email || 'Unknown'}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-2">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium">{lead.field || 'No Event'}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${lead.priority === 'High' ? 'bg-red-100 text-red-600' :
                          lead.priority === 'Low' ? 'bg-green-100 text-green-600' :
                            'bg-yellow-100 text-yellow-600'
                          }`}>{lead.priority || 'Medium'}</span>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      No leads in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">Name</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap hidden sm:table-cell">Company</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">Email</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap hidden md:table-cell">Priority</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap hidden lg:table-cell">Generated By</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map(lead => (
                  <tr key={lead._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-800 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span>{lead.name}</span>
                        <span className="text-[10px] text-slate-400 sm:hidden">{lead.company}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap hidden sm:table-cell">{lead.company}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      <a href={`mailto:${lead.email}`} className="hover:text-indigo-600 transition-colors">
                        {lead.email}
                      </a>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${lead.status === 'Not Contacted' ? 'bg-slate-100 text-slate-600' :
                        lead.status === 'Contacted' ? 'bg-blue-100 text-blue-600' :
                          lead.status === 'In Progress' ? 'bg-amber-100 text-amber-600' :
                            'bg-green-100 text-green-600'
                        }`}>{lead.status}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${lead.priority === 'High' ? 'bg-red-100 text-red-600' :
                        lead.priority === 'Low' ? 'bg-green-100 text-green-600' :
                          'bg-yellow-100 text-yellow-600'
                        }`}>{lead.priority || 'Medium'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600">
                        {lead.owner?.email || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(lead)}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold p-2 hover:bg-indigo-50 rounded-lg transition-all"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredLeads.length === 0 && (
            <div className="text-center py-12 text-slate-400 font-medium">No leads found matching your search</div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {editingLead && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setEditingLead(null)}>
          <div className="bg-white p-6 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">Edit Lead</h2>
              <button onClick={() => setEditingLead(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input type="text" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                <input type="text" value={editForm.company || ''} onChange={e => setEditForm({ ...editForm, company: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input type="text" value={editForm.phone || ''} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <input type="text" value={editForm.address || ''} onChange={e => setEditForm({ ...editForm, address: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Owner</label>
                <input type="text" value={editForm.assignedTo || ''} onChange={e => setEditForm({ ...editForm, assignedTo: e.target.value })} placeholder="CRM Owner Name" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Events</label>
                <input type="text" value={editForm.field || ''} onChange={e => setEditForm({ ...editForm, field: e.target.value })} placeholder="" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <select value={editForm.priority || 'Medium'} onChange={e => setEditForm({ ...editForm, priority: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Stage</label>
                  <select
                    value={editForm.stage || 'New Leads'}
                    onChange={e => {
                      const newStage = e.target.value;
                      const newStatus = reverseStageMapping[newStage] || editForm.status;
                      setEditForm({ ...editForm, stage: newStage, status: newStatus });
                    }}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={editForm.status || 'Not Contacted'}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Not Contacted">Not Contacted</option>
                  <option value="Contacted">Contacted</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditingLead(null)} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {leads.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          No leads yet. Convert contacts to leads from the Contacts page.
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, iconBg, label, value }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100">
      <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
