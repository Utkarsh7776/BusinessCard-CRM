import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, Clock, Scan, Layers, UserCheck, Mail, CheckCircle, Circle } from 'lucide-react';
import { API } from '../api';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("crm_user") || "{}");
  const [stats, setStats] = useState({
    totalContacts: 0,
    newLeads: 0,
    pendingTasks: 0,
    scannedToday: 0
  });
  const [recentContacts, setRecentContacts] = useState([]);
  const [tasks, setTasks] = useState({
    pending: [],
    completed: []
  });
  const [selectedContact, setSelectedContact] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cardsRes, leadsRes] = await Promise.all([
        API.get('/cards'),
        API.get('/leads')
      ]);

      const cards = cardsRes.data;
      const leads = leadsRes.data;

      // Calculate stats
      const today = new Date().toDateString();
      const scannedToday = cards.filter(c => new Date(c.createdAt).toDateString() === today).length;

      setStats({
        totalContacts: cards.length,
        newLeads: leads.filter(l => l.status === 'Not Contacted').length,
        pendingTasks: leads.filter(l => l.status !== 'Closed').length,
        scannedToday
      });

      // Recent contacts (last 5)
      setRecentContacts(cards.slice(0, 5));

      // Generate tasks from leads
      const pendingTasks = leads
        .filter(l => l.status !== 'Closed')
        .map(l => {
          let title = '';
          let type = '';

          if (l.status === 'Not Contacted') {
            title = `Reach out to ${l.name}`;
            type = 'new';
          } else if (l.status === 'Contacted') {
            title = `Follow up with ${l.name}`;
            type = 'followup';
          } else if (l.status === 'In Progress') {
            title = `Close deal with ${l.name}`;
            type = 'negotiation';
          }

          return {
            id: l._id,
            title,
            assignee: l.assignedTo || 'Unassigned',
            dueDate: new Date(new Date(l.createdAt).getTime() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB'), // Due 3 days after creation
            type,
            status: l.status,
            priority: l.priority || 'Medium'
          };
        })
        .slice(0, 5); // Show top 5

      const completedTasks = leads
        .filter(l => l.status === 'Closed')
        .slice(0, 5)
        .map(l => ({
          id: l._id,
          title: `Deal closed with ${l.name}`,
          assignee: l.assignedTo || 'Unassigned'
        }));

      setTasks({ pending: pendingTasks, completed: completedTasks });

    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  };

  const handleTaskComplete = async (taskId, currentStatus) => {
    try {
      let nextStatus = '';
      if (currentStatus === 'Not Contacted') nextStatus = 'Contacted';
      else if (currentStatus === 'Contacted') nextStatus = 'In Progress';
      else if (currentStatus === 'In Progress') nextStatus = 'Closed';

      if (nextStatus) {
        await API.put(`/leads/${taskId}`, { status: nextStatus });
        fetchData(); // Refresh data
      }
    } catch (err) {
      console.error('Failed to update task:', err);
      alert('Failed to complete task');
    }
  };

  const statusColors = {
    'Lead': 'bg-indigo-100 text-indigo-700',
    'Contact': 'bg-blue-100 text-blue-700',
    'Customer': 'bg-green-100 text-green-700'
  };

  const priorityColors = {
    'High': 'bg-red-100 text-red-700',
    'Medium': 'bg-yellow-100 text-yellow-700',
    'Low': 'bg-green-100 text-green-700'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">CRM Dashboard</h1>
        <p className="text-slate-500 text-sm">
          Welcome back, <span className="font-semibold text-indigo-600">{user?.email || "User"}</span>! Here's your personal business overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Users size={20} className="text-indigo-600" />}
          iconBg="bg-indigo-100"
          label="Total Contacts"
          value={stats.totalContacts}
        />
        <StatCard
          icon={<TrendingUp size={20} className="text-emerald-600" />}
          iconBg="bg-emerald-100"
          label="New Leads"
          value={stats.newLeads}
        />
        <StatCard
          icon={<Clock size={20} className="text-orange-600" />}
          iconBg="bg-orange-100"
          label="Pending Tasks"
          value={stats.pendingTasks}
        />
        <StatCard
          icon={<Scan size={20} className="text-purple-600" />}
          iconBg="bg-purple-100"
          label="Scanned Today"
          value={stats.scannedToday}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/scan')}
            className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-all text-left"
          >
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Scan size={20} className="text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-indigo-900">Scan Business Card</p>
              <p className="text-sm text-indigo-600">Add new contact instantly</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/leads')}
            className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-left"
          >
            <div className="p-2 bg-emerald-100 rounded-lg">
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">Manage Leads</p>
              <p className="text-sm text-slate-500">Track your sales pipeline</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/contacts')}
            className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-left"
          >
            <div className="p-2 bg-purple-100 rounded-lg">
              <UserCheck size={20} className="text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">View All Contacts</p>
              <p className="text-sm text-slate-500">Manage your CRM database</p>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Contacts */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Recent Contacts</h3>
          <div className="space-y-4">
            {recentContacts.length > 0 ? recentContacts.map(contact => (
              <div
                key={contact._id}
                className="flex items-start justify-between p-4 bg-slate-100/50 rounded-xl cursor-pointer hover:bg-slate-200/50 transition-all border border-transparent hover:border-slate-200"
                onClick={() => setSelectedContact(contact)}
              >
                <div className="flex gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${contact.status === 'Lead' ? 'bg-indigo-500' :
                    contact.status === 'Contact' ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}>
                    {contact.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{contact.name}</p>
                    <p className="text-sm text-slate-500">
                      {contact.jobTitle}{contact.jobTitle && contact.company ? ' at ' : ''}{contact.company}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[contact.status] || statusColors['Lead']}`}>
                        {contact.status || 'Lead'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                        {contact.source || 'Card Scan'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <p>{contact.createdAt ? new Date(contact.createdAt).toLocaleDateString('en-GB') : 'N/A'}</p>
                  <p>via Business Card Scan</p>
                  {contact.owner?.email && (
                    <p className="text-indigo-500 font-semibold mt-0.5">by {contact.owner.email}</p>
                  )}
                </div>
              </div>
            )) : (
              <p className="text-slate-400 text-center py-8">No contacts yet. Scan a business card to get started.</p>
            )}
          </div>
        </div>

        {/* Active Workflows & Tasks */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-800">Active Workflows & Tasks</h3>
            <p className="text-sm text-slate-500">Automated actions from scanned business cards</p>
          </div>

          {/* Pending Tasks */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={14} className="text-orange-500" />
              <span className="text-sm font-medium text-slate-700">Pending ({tasks.pending.length})</span>
            </div>
            <div className="space-y-3">
              {tasks.pending.length > 0 ? tasks.pending.map(task => (
                <div key={task.id} className={`p-4 rounded-xl border-l-4 ${task.type === 'new' ? 'bg-amber-50 border-amber-400' :
                  task.type === 'negotiation' ? 'bg-blue-50 border-blue-400' : 'bg-orange-50 border-orange-400'
                  }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-slate-800">{task.title}</p>
                      <div className="flex gap-4 mt-1 text-xs text-slate-500">
                        <span>{task.assignee}</span>
                        <span>Due: {task.dueDate}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${task.priority === 'High' ? 'bg-red-100 text-red-600' :
                          task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-green-100 text-green-600'
                          }`}>{task.priority}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTaskComplete(task.id, task.status)}
                      className="px-3 py-1 bg-white border border-emerald-200 text-emerald-600 rounded-lg text-xs font-medium hover:bg-emerald-50 flex items-center gap-1 transition-colors"
                    >
                      <CheckCircle size={12} /> {task.status === 'In Progress' ? 'Close Deal' : 'Complete'}
                    </button>
                  </div>
                </div>
              )) : (
                <p className="text-slate-400 text-sm">No pending tasks</p>
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle size={14} className="text-emerald-500" />
              <span className="text-sm font-medium text-slate-700">Completed ({tasks.completed.length})</span>
            </div>
            <div className="space-y-3">
              {tasks.completed.length > 0 ? tasks.completed.map(task => (
                <div key={task.id} className="p-4 bg-emerald-50 rounded-xl flex items-center gap-3">
                  <Mail size={16} className="text-emerald-600" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-800 line-through">{task.title}</p>
                    <p className="text-xs text-slate-500">{task.assignee}</p>
                  </div>
                  <CheckCircle size={18} className="text-emerald-500" />
                </div>
              )) : (
                <p className="text-slate-400 text-sm">No completed tasks yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Details Modal */}
      {selectedContact && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelectedContact(null)}>
          <div className="bg-white p-7 rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900 border-b-2 border-indigo-600 pb-1">Contact Information</h2>
              <button
                onClick={() => setSelectedContact(null)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
              >
                <Users size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-5">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg ${selectedContact.status === 'Lead' ? 'bg-indigo-600' :
                  selectedContact.status === 'Contact' ? 'bg-blue-600' : 'bg-emerald-600'
                  }`}>
                  {selectedContact.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 leading-tight">{selectedContact.name}</h3>
                  <p className="text-slate-500 font-medium">{selectedContact.jobTitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-5 gap-x-4">
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Company</p>
                  <p className="font-semibold text-slate-700">{selectedContact.company || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Status</p>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statusColors[selectedContact.status] || statusColors['Lead']}`}>
                    {selectedContact.status || 'Lead'}
                  </span>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Email</p>
                  <a href={`mailto:${selectedContact.email}`} className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors break-all">{selectedContact.email || 'N/A'}</a>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Phone</p>
                  <a href={`tel:${selectedContact.phone}`} className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">{selectedContact.phone || 'N/A'}</a>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Address</p>
                  <p className="font-semibold text-slate-700">{selectedContact.address || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Website</p>
                  <a href={selectedContact.website?.startsWith('http') ? selectedContact.website : `https://${selectedContact.website}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors break-all">{selectedContact.website || 'N/A'}</a>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Owner</p>
                  <p className="font-semibold text-slate-700">{selectedContact.assignedTo || 'Unassigned'}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Events</p>
                  <p className="font-semibold text-slate-700">{selectedContact.field || 'No Event'}</p>
                </div>
              </div>

              {selectedContact.comment && (
                <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100/50">
                  <p className="text-indigo-400 text-[10px] uppercase font-bold tracking-wider mb-2">Internal Notes</p>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">{selectedContact.comment}</p>
                </div>
              )}

              <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <span>Created: {new Date(selectedContact.createdAt).toLocaleDateString()}</span>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-bold text-xs transition-all shadow-md shadow-slate-200"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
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
