import React from 'react';
import { 
  PieChart, Pie, Cell, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { Scan, Users, Target, BarChart3, TrendingUp, Clock } from 'lucide-react';

const pieData = [
  { name: 'Leads', value: 50, color: '#3B82F6' },
  { name: 'Contacts', value: 25, color: '#10B981' },
  { name: 'Customers', value: 25, color: '#8B5CF6' },
];

const lineData = [
  { name: 'Week 1', scans: 7 },
  { name: 'Week 2', scans: 11.5 },
  { name: 'Week 3', scans: 8.5 },
  { name: 'Week 4', scans: 10.5 },
];

export default function Analytics() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics & Reports</h1>
        <p className="text-slate-500 text-sm mt-1">Track your CRM performance and scanning metrics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Cards Scanned" value="8" sub="All time" icon={<Scan size={20} className="text-slate-600" />} trend="up" />
        <StatCard title="Leads Created" value="8" sub="From scans" icon={<Users size={20} className="text-slate-600" />} trend="up" />
        <StatCard title="Conversions" value="2" sub="To customers" icon={<Target size={20} className="text-slate-600" />} trend="up" />
        <StatCard title="Conversion Rate" value="25.0%" sub="Scan to customer" icon={<BarChart3 size={20} className="text-slate-600" />} trend="up" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart Card */}
        <div className="bg-white p-7 rounded-[20px] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-8 text-slate-800 font-semibold">
            <Clock size={18} className="text-slate-400" />
            <h3>Contact Status Distribution</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-6">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wide">
                <div className="w-3 h-3 rounded-full" style={{ background: d.color }}></div> {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart Card */}
        <div className="bg-white p-7 rounded-[20px] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 mb-8 text-slate-800 font-semibold">
            <TrendingUp size={18} className="text-slate-400" />
            <h3>Scanning Activity Trend</h3>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} ticks={[0, 3, 6, 9, 12]} />
                <Tooltip />
                <Line type="monotone" dataKey="scans" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 5, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center mt-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-widest">
              <div className="w-3 h-0.5 bg-blue-500"></div> Cards Scanned
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub, icon, trend }) {
  return (
    <div className="bg-white p-6 rounded-[20px] border border-slate-100 shadow-sm relative group">
      <div className="flex justify-between items-start mb-6">
        <div className="p-2.5 bg-slate-50 rounded-xl group-hover:bg-slate-100 transition-colors">
          {icon}
        </div>
        {trend === 'up' && (
          <TrendingUp size={16} className="text-green-500" />
        )}
      </div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h2 className="text-2xl font-bold text-slate-900 mt-1">{value}</h2>
      <p className="text-green-500 text-[11px] font-bold mt-2 uppercase tracking-tight">{sub}</p>
    </div>
  );
}