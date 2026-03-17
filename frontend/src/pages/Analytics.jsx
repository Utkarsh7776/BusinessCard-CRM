import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Scan, Users, Target, BarChart3, TrendingUp, Clock, Calendar } from 'lucide-react';
import { API } from '../api';

export default function Analytics() {
  const [stats, setStats] = useState({
    totalCards: 0,
    totalLeads: 0,
    conversions: 0,
    conversionRate: 0,
    leads: 0,
    contacts: 0,
    customers: 0,
    pendingTasks: 0,
    completedTasks: 0
  });
  const [weeklyData, setWeeklyData] = useState([]);
  const [eventsData, setEventsData] = useState([]);
  const [teamData, setTeamData] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [cardsRes, leadsRes] = await Promise.all([
        API.get('/cards'),
        API.get('/leads')
      ]);

      const cards = cardsRes.data;
      const leads = leadsRes.data;

      const leadsCount = cards.filter(c => c.status === 'Lead').length;
      const contactsCount = cards.filter(c => c.status === 'Contact').length;
      const customersCount = cards.filter(c => c.status === 'Customer').length;
      const conversions = customersCount;
      const conversionRate = cards.length > 0 ? ((conversions / cards.length) * 100).toFixed(1) : 0;
      const pendingTasks = leads.filter(l => l.status !== 'Closed').length;
      const completedTasks = leads.filter(l => l.status === 'Closed').length;

      setStats({
        totalCards: cards.length,
        totalLeads: leads.length,
        conversions,
        conversionRate,
        leads: leadsCount,
        contacts: contactsCount,
        customers: customersCount,
        pendingTasks,
        completedTasks,
        totalWorkflows: leads.length
      });

      // Weekly scanning data
      const weeklyScans = generateWeeklyData(cards);
      setWeeklyData(weeklyScans);

      // Events data from sources
      const sourceGroups = {};
      cards.forEach(card => {
        const source = card.source || 'Business Card Scan';
        sourceGroups[source] = (sourceGroups[source] || 0) + 1;
      });
      const eventsArr = Object.entries(sourceGroups).map(([name, count]) => ({ name: name.substring(0, 15), contacts: count }));
      setEventsData(eventsArr);

      // Team data from owners
      const ownerGroups = {};
      cards.forEach(card => {
        const owner = card.owner || 'Unassigned';
        ownerGroups[owner] = (ownerGroups[owner] || 0) + 1;
      });
      const teamArr = Object.entries(ownerGroups).map(([name, count]) => ({ name, contacts: count }));
      setTeamData(teamArr);

    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const generateWeeklyData = (cards) => {
    const now = new Date();
    const weeks = [];

    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7) - 6);
      const weekEnd = new Date(now);
      weekEnd.setDate(now.getDate() - (i * 7));

      const count = cards.filter(card => {
        const cardDate = new Date(card.createdAt);
        return cardDate >= weekStart && cardDate <= weekEnd;
      }).length;

      weeks.push({
        name: `Week ${4 - i}`,
        scans: count
      });
    }

    return weeks;
  };

  const pieData = [
    { name: 'Leads', value: stats.leads || 0, color: '#3B82F6' },
    { name: 'Contacts', value: stats.contacts || 0, color: '#10B981' },
    { name: 'Customers', value: stats.customers || 0, color: '#8B5CF6' },
  ].filter(d => d.value > 0);

  const displayPieData = pieData;

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, value }) => {
    const radius = outerRadius * 1.3;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill={name === 'Leads' ? '#3B82F6' : name === 'Contacts' ? '#10B981' : '#8B5CF6'} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12} fontWeight={500}>
        {`${name}: ${value}`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics & Reports</h1>
        <p className="text-slate-500 text-sm">Track your CRM performance and scanning metrics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={<Scan size={20} className="text-indigo-600" />} iconBg="bg-indigo-100" label="Total Cards Scanned" value={stats.totalCards} sub="All time" />
        <StatCard icon={<Users size={20} className="text-emerald-600" />} iconBg="bg-emerald-100" label="Leads Created" value={stats.totalLeads} sub="From scans" />
        <StatCard icon={<Target size={20} className="text-orange-600" />} iconBg="bg-orange-100" label="Conversions" value={stats.conversions} sub="To customers" />
        <StatCard icon={<BarChart3 size={20} className="text-amber-600" />} iconBg="bg-amber-100" label="Conversion Rate" value={`${stats.conversionRate}%`} sub="Scan to customer" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2 mb-6 text-slate-800 font-semibold">
            <Clock size={16} className="text-slate-400" />
            <h3>Contact Status Distribution</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={displayPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={90}
                  dataKey="value"
                  label={renderCustomizedLabel}
                  labelLine={false}
                >
                  {displayPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {displayPieData.map(d => (
              <div key={d.name} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <div className="w-3 h-3 rounded-full" style={{ background: d.color }}></div> {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2 mb-6 text-slate-800 font-semibold">
            <Calendar size={16} className="text-slate-400" />
            <h3>Scanning Activity Trend</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyData.length > 0 ? weeklyData : [
                { name: 'Week 1', scans: 14 },
                { name: 'Week 2', scans: 10 },
                { name: 'Week 3', scans: 13 },
                { name: 'Week 4', scans: 6 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Line type="monotone" dataKey="scans" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4, fill: '#3B82F6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-3 h-0.5 bg-blue-500"></div> Cards Scanned
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Events */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2 mb-6 text-slate-800 font-semibold">
            <BarChart3 size={16} className="text-slate-400" />
            <h3>Top Events & Tags</h3>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Bar dataKey="contacts" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-3 h-3 rounded bg-emerald-500"></div> Contacts
            </div>
          </div>
        </div>

        {/* Bar Chart - Team */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2 mb-6 text-slate-800 font-semibold">
            <Users size={16} className="text-slate-400" />
            <h3>Team Performance</h3>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip />
                <Bar dataKey="contacts" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-3 h-3 rounded bg-purple-500"></div> Contacts Managed
            </div>
          </div>
        </div>
      </div>

      {/* Workflow Statistics */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-4">Workflow Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-emerald-50 p-4 rounded-xl">
            <p className="text-sm text-emerald-600 font-medium">Total Workflows</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.totalWorkflows || 0}</p>
          </div>
          <div className="bg-amber-50 p-4 rounded-xl">
            <p className="text-sm text-amber-600 font-medium">Pending Tasks</p>
            <p className="text-2xl font-bold text-amber-700">{stats.pendingTasks}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-xl">
            <p className="text-sm text-green-600 font-medium">Completed Tasks</p>
            <p className="text-2xl font-bold text-green-700">{stats.completedTasks}</p>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      {stats.totalCards > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-4">Key Insights</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></span>
              <span className="text-sm text-slate-600">
                Your team has scanned <strong className="text-slate-800">{stats.totalCards} business cards</strong> with a conversion rate of <strong className="text-slate-800">{stats.conversionRate}%</strong> to customers.
              </span>
            </li>
            {stats.totalLeads > 0 && (
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5"></span>
                <span className="text-sm text-slate-600">
                  <strong className="text-slate-800">{stats.totalLeads} leads</strong> are currently in your pipeline, ready for follow-up activities.
                </span>
              </li>
            )}
            {eventsData.length > 0 && (
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-purple-500 rounded-full mt-1.5"></span>
                <span className="text-sm text-slate-600">
                  Most active event: <strong className="text-slate-800">{eventsData[0]?.name}</strong> with <strong className="text-slate-800">{eventsData[0]?.contacts} contacts</strong> collected.
                </span>
              </li>
            )}
            {teamData.length > 0 && (
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 bg-amber-500 rounded-full mt-1.5"></span>
                <span className="text-sm text-slate-600">
                  Top performing team member: <strong className="text-slate-800">{teamData[0]?.name}</strong> managing <strong className="text-slate-800">{teamData[0]?.contacts} contacts</strong>.
                </span>
              </li>
            )}
          </ul>
        </div>
      )}

      {stats.totalCards === 0 && (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center">
          <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="text-indigo-600" size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Analytics Data Yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto mt-2">
            Start scanning business cards to see your CRM metrics and team performance insights here.
          </p>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, iconBg, label, value, sub }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
          {icon}
        </div>
        <TrendingUp size={14} className="text-emerald-500" />
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-emerald-500 font-medium mt-1">{sub}</p>
    </div>
  );
}
