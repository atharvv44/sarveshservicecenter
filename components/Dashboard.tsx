
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, FileText, TrendingUp, ArrowUpRight, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { InwardEntry, DeliveryChallan, Invoice } from '../types';

interface DashboardProps {
  inwardEntries: InwardEntry[];
  dcs: DeliveryChallan[];
  invoices: Invoice[];
}

const StatCard: React.FC<{ title: string; value: string; subValue?: string; icon: React.ReactNode; colorClass: string }> = ({ title, value, subValue, icon, colorClass }) => (
  <div className="bg-white overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 rounded-2xl border border-slate-100 group">
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
            <p className="text-sm font-medium text-slate-500 truncate mb-1">{title}</p>
            <div className="flex items-baseline">
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                {subValue && <span className="ml-2 text-xs font-medium text-emerald-600 flex items-center"><ArrowUpRight className="w-3 h-3 mr-0.5"/> {subValue}</span>}
            </div>
        </div>
        <div className={`flex-shrink-0 rounded-xl p-3 ${colorClass} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
            {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-6 h-6 ${colorClass.replace('bg-', 'text-')}` })}
        </div>
      </div>
    </div>
  </div>
);

const QuickAction: React.FC<{ to: string; title: string; icon: React.ReactNode; color: string }> = ({ to, title, icon, color }) => (
    <Link to={to} className="flex flex-col items-center justify-center p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 group">
        <div className={`w-12 h-12 rounded-full ${color} bg-opacity-10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
            {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-6 h-6 ${color.replace('bg-', 'text-')}` })}
        </div>
        <span className="text-sm font-semibold text-slate-700">{title}</span>
    </Link>
);

const Dashboard: React.FC<DashboardProps> = ({ inwardEntries = [], dcs = [], invoices = [] }) => {
  
  // --- CALCULATE REAL STATS ---
  
  const pendingInwards = inwardEntries.filter(e => e.status === 'RECEIVED').length;
  const openDCs = dcs.filter(d => d.status === 'OPEN').length;
  const totalInvoices = invoices.length;

  // Calculate Monthly Revenue
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyRevenue = invoices
    .filter(inv => {
        const d = new Date(inv.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, inv) => sum + inv.total, 0);

  // Prepare Chart Data (Last 7 Days)
  const chartData = useMemo(() => {
      const days = [];
      for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
          
          // Sum invoices for this day
          const dayTotal = invoices
            .filter(inv => new Date(inv.date).toDateString() === d.toDateString())
            .reduce((sum, inv) => sum + inv.total, 0);

          days.push({ name: dayStr, amount: dayTotal });
      }
      return days;
  }, [invoices]);

  // Recent Activity (Last 3 Invoices)
  const recentInvoices = invoices.slice(0, 3);

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, here is your daily overview.</p>
          </div>
          <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Pending Inwards" 
          value={pendingInwards.toString()} 
          icon={<Package />} 
          colorClass="bg-amber-500"
        />
        <StatCard 
          title="Open DCs" 
          value={openDCs.toString()} 
          icon={<Truck />} 
          colorClass="bg-blue-500"
        />
        <StatCard 
          title="Invoices Generated" 
          value={totalInvoices.toString()} 
          icon={<FileText />} 
          colorClass="bg-indigo-500"
        />
        <StatCard 
          title="Revenue (Month)" 
          value={`₹${monthlyRevenue.toLocaleString()}`} 
          icon={<TrendingUp />} 
          colorClass="bg-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart Area */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-slate-900">Revenue Trend (Last 7 Days)</h3>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `₹${value}`} />
                        <Tooltip 
                            contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                            formatter={(value: number) => [`₹${value}`, 'Revenue']}
                        />
                        <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                </ResponsiveContainer>
              </div>
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-4">
                      <QuickAction to="/inward" title="New Entry" icon={<Package />} color="bg-amber-500" />
                      <QuickAction to="/dc" title="New DC" icon={<Truck />} color="bg-blue-500" />
                      <QuickAction to="/invoice" title="New Bill" icon={<FileText />} color="bg-indigo-500" />
                      <QuickAction to="/admin" title="Settings" icon={<TrendingUp />} color="bg-slate-500" />
                  </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                      {recentInvoices.length > 0 ? recentInvoices.map((inv, i) => (
                          <div key={inv.id} className="flex items-start pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-3 text-slate-500 shrink-0">
                                  <Clock className="w-4 h-4" />
                              </div>
                              <div>
                                  <p className="text-sm font-medium text-slate-900">Invoice #{inv.invoiceNumber}</p>
                                  <p className="text-xs text-slate-500 mt-0.5">{inv.customer.name} - ₹{inv.total}</p>
                              </div>
                          </div>
                      )) : (
                          <p className="text-sm text-slate-400 italic">No recent activity found.</p>
                      )}
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
