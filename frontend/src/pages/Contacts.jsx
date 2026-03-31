import React, { useState, useEffect } from 'react';
import { Search, MoreVertical, Building2, Mail, Phone, Tag, X, Edit2, UserPlus, Trash2, User, UserCheck, MapPin, Loader2 } from 'lucide-react';
import { API } from '../api';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [menuOpen, setMenuOpen] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [convertDialog, setConvertDialog] = useState(null);

  const fetchContacts = () => {
    setLoading(true);
    API.get('/cards')
      .then(res => setContacts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const filteredContacts = contacts.filter(c => {
    const searchLow = searchQuery.toLowerCase();
    const matchesSearch = !searchLow || (
      c.name?.toLowerCase().includes(searchLow) ||
      c.email?.toLowerCase().includes(searchLow) ||
      c.company?.toLowerCase().includes(searchLow)
    );

    if (activeFilter === 'All') return matchesSearch;
    if (activeFilter === 'Leads') return matchesSearch && c.status === 'Lead';
    if (activeFilter === 'Contacts') return matchesSearch && c.status === 'Contact';
    if (activeFilter === 'Customers') return matchesSearch && c.status === 'Customer';
    return matchesSearch;
  });

  const counts = {
    all: contacts.length,
    leads: contacts.filter(c => c.status === 'Lead').length,
    contacts: contacts.filter(c => c.status === 'Contact').length,
    customers: contacts.filter(c => c.status === 'Customer').length,
  };

  const handleEdit = (contact) => {
    setEditingContact(contact._id);
    setEditForm({ ...contact });
    setMenuOpen(null);
  };

  const handleSave = async () => {
    try {
      await API.put(`/cards/${editingContact}`, editForm);
      setEditingContact(null);
      fetchContacts();
    } catch (err) {
      alert('Failed to save changes');
    }
  };

  const handleConvertToLead = async (id) => {
    setConvertDialog(id);
    setMenuOpen(null);
  };

  const confirmConvert = async (type) => {
    try {
      if (type === 'lead') {
        await API.post(`/leads/convert/${convertDialog}`);
        alert('Successfully converted to lead! Check the Leads page.');
      } else {
        await API.put(`/cards/${convertDialog}`, { status: type === 'contact' ? 'Contact' : 'Customer' });
        alert(`Successfully marked as ${type}!`);
      }
      setConvertDialog(null);
      fetchContacts();
    } catch (err) {
      alert('Failed to convert');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    try {
      await API.delete(`/cards/${id}`);
      setMenuOpen(null);
      fetchContacts();
    } catch (err) {
      alert('Failed to delete contact');
    }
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
      <div className="mt-4">
        <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
        <p className="text-slate-500 text-sm">Manage your CRM database</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>
        <div className="flex bg-slate-50 p-1 rounded-xl gap-1">
          {[
            { key: 'All', label: `All (${counts.all})` },
            { key: 'Leads', label: `Leads (${counts.leads})` },
            { key: 'Contacts', label: `Contacts (${counts.contacts})` },
            { key: 'Customers', label: `Customers (${counts.customers})` },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeFilter === f.key ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContacts.map(c => (
          <div key={c._id} className="bg-white p-7 rounded-[28px] border border-slate-100 shadow-sm hover:shadow-lg transition-all relative group">
            {/* Three dots menu */}
            <div className="absolute top-7 right-7">
              <button
                onClick={() => setMenuOpen(menuOpen === c._id ? null : c._id)}
                className="text-slate-300 hover:text-slate-500"
              >
                <MoreVertical size={18} />
              </button>

              {menuOpen === c._id && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-lg z-10">
                  <button
                    onClick={() => handleEdit(c)}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 rounded-t-xl"
                  >
                    <Edit2 size={14} /> Edit Contact
                  </button>
                  {!c.converted && (
                    <button
                      onClick={() => handleConvertToLead(c._id)}
                      className="w-full px-4 py-2.5 text-left text-sm text-indigo-600 hover:bg-indigo-50 flex items-center gap-2"
                    >
                      <UserPlus size={14} /> Convert to Lead
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 rounded-b-xl"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-5 mb-7">
              <div className={`w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl ring-4 ring-white shadow-lg`}>
                {c.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-[17px]">{c.name}</h3>
                <p className="text-sm font-medium text-slate-400 capitalize">{c.jobTitle}</p>
              </div>
            </div>
            <div className="space-y-3.5 mb-7 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-3.5"><Building2 size={16} className="text-slate-300" /> {c.company}</div>
              <a href={`mailto:${c.email}`} className="flex items-center gap-3.5 hover:text-indigo-600 transition-colors">
                <Mail size={16} className="text-slate-300" /> {c.email}
              </a>
              <a href={`tel:${c.phone}`} className="flex items-center gap-3.5 hover:text-indigo-600 transition-colors">
                <Phone size={16} className="text-slate-300" /> {c.phone}
              </a>
              {c.address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 hover:text-indigo-600 transition-colors"
                >
                  <MapPin size={16} className="text-slate-300" /> <span className="line-clamp-1">{c.address}</span>
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-7">
              <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${c.status === 'Lead' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                c.status === 'Contact' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                  'bg-green-50 text-green-600 border border-green-100'
                }`}>{c.status || 'Lead'}</span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-50 text-slate-400 border border-slate-100 flex items-center gap-1.5">
                <Tag size={10} /> {c.field || 'No Event'}
              </span>
            </div>
            <div className="pt-6 border-t border-slate-50 space-y-1 text-[11px] text-slate-400 font-bold uppercase tracking-widest">
              <div className="flex justify-between items-center">
                <span>Owner: <span className="text-slate-600 normal-case font-semibold">{c.assignedTo || 'Unassigned'}</span></span>
              </div>
              <div className="flex justify-between items-center">
                <span>Added: <span className="text-slate-600 normal-case">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}</span></span>
              </div>
              {c.owner?.email && (
                <div className="flex items-center gap-1 mt-1">
                  <span>Generated by:</span>
                  <span className="text-indigo-600 normal-case font-semibold">{c.owner.email}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingContact && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setEditingContact(null)}>
          <div className="bg-white p-6 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Edit Contact</h2>
              <button onClick={() => setEditingContact(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={editForm.jobTitle || ''}
                  onChange={e => setEditForm({ ...editForm, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                <input
                  type="text"
                  value={editForm.company || ''}
                  onChange={e => setEditForm({ ...editForm, company: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
                <input
                  type="text"
                  value={editForm.website || ''}
                  onChange={e => setEditForm({ ...editForm, website: e.target.value })}
                  placeholder="www.example.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={editForm.email || ''}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={editForm.phone || ''}
                  onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={editForm.address || ''}
                  onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Owner</label>
                <input
                  type="text"
                  value={editForm.assignedTo || ''}
                  onChange={e => setEditForm({ ...editForm, assignedTo: e.target.value })}
                  placeholder="CRM Owner Name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Events</label>
                <input
                  type="text"
                  value={editForm.field || ''}
                  onChange={e => setEditForm({ ...editForm, field: e.target.value })}
                  placeholder=""
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={editForm.status || 'Lead'}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                >
                  <option value="Lead">Lead</option>
                  <option value="Contact">Contact</option>
                  <option value="Customer">Customer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Comment</label>
                <textarea
                  value={editForm.comment || ''}
                  onChange={e => setEditForm({ ...editForm, comment: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm h-24 resize-none"
                  placeholder="Add a comment..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditingContact(null)}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )
      }

      {
        loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <p className="text-slate-500 font-medium animate-pulse">Fetching contacts, please wait...</p>
          </div>
        ) : filteredContacts.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            No contacts found. Scan a business card to add contacts.
          </div>
        )
      }

      {/* Convert Dialog */}
      {
        convertDialog && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setConvertDialog(null)}>
            <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">Convert Contact</h2>
                <button onClick={() => setConvertDialog(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>
              <p className="text-slate-600 mb-6">What would you like to do with this contact?</p>
              <div className="space-y-3">
                <button
                  onClick={() => confirmConvert('lead')}
                  className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} /> Add to Leads Pipeline
                </button>
                <button
                  onClick={() => confirmConvert('contact')}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <User size={18} /> Mark as Contact
                </button>
                <button
                  onClick={() => confirmConvert('customer')}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 flex items-center justify-center gap-2"
                >
                  <UserCheck size={18} /> Mark as Customer
                </button>
                <button
                  onClick={() => setConvertDialog(null)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
