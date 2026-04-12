"use client";
import { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatusDot, HeatmapCell } from './Charts';
import { StatCard, cardGradients } from './StatCard';
import { AnimatedNumber, ButtonRipple } from './Animations';
import { motion } from 'framer-motion';

interface AnalyticsData {
  userGrowth: { month: string; users: number }[];
  conversationStats: { date: string; count: number }[];
  topFeatures: { name: string; usage: number }[];
  revenueData: { month: string; revenue: number }[];
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const toast = useToast();

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/admin/analytics?range=${timeRange}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
      } else {
        toast.show('Failed to load analytics');
      }
    } catch (err) {
      console.error(err);
      toast.show('Error loading analytics');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (format: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/admin/export?format=${format}&range=${timeRange}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${Date.now()}.${format}`;
        a.click();
        toast.show(`Exported as ${format.toUpperCase()}`);
      }
    } catch (err) {
      toast.show('Export failed');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6]"></div></div>;

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#F1F5F9]">📈 Analytics Dashboard</h2>
        <div className="flex gap-2">
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="px-3 py-2 bg-[#1E293B] border border-[#334155] rounded-xl text-[#F1F5F9]">
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
          <ButtonRipple onClick={() => exportData('csv')} className="px-4 py-2 bg-[#10B981] text-white rounded-xl hover:bg-[#059669] transition-colors shadow-lg">📥 Export CSV</ButtonRipple>
          <ButtonRipple onClick={() => exportData('pdf')} className="px-4 py-2 bg-[#EF4444] text-white rounded-xl hover:bg-[#DC2626] transition-colors shadow-lg">📄 Export PDF</ButtonRipple>
        </div>
      </div>

      {/* Premium Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Total Users"
          value={<AnimatedNumber value={data?.userGrowth.reduce((a, b) => a + b.users, 0) || 0} />}
          trend="12% from last period"
          percentage={78}
          gradient={cardGradients.blue}
        />
        
        <StatCard
          icon="💬"
          label="Conversations"
          value={<AnimatedNumber value={data?.conversationStats.reduce((a, b) => a + b.count, 0) || 0} />}
          trend="8% from last period"
          percentage={65}
          gradient={cardGradients.green}
        />
        
        <StatCard
          icon="💰"
          label="Revenue"
          value={`$${data?.revenueData.reduce((a, b) => a + b.revenue, 0).toLocaleString() || 0}`}
          trend="15% from last period"
          percentage={92}
          gradient={cardGradients.amber}
        />
        
        <StatCard
          icon="⭐"
          label="Engagement Rate"
          value="87%"
          trend="5% from last period"
          percentage={87}
          gradient={cardGradients.purple}
        />
      </div>

      {/* Charts with Glassmorphism */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155] backdrop-blur-md relative" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: 'rgba(30, 41, 59, 0.8)' }}>
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-2xl" 
            style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
            }}
          />
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9] relative z-10">User Growth Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data?.userGrowth}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="users" stroke="#3B82F6" fillOpacity={1} fill="url(#colorUsers)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155] backdrop-blur-md relative" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: 'rgba(30, 41, 59, 0.8)' }}>
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-2xl" 
            style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
            }}
          />
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9] relative z-10">Daily Conversations</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data?.conversationStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }} />
              <Line type="monotone" dataKey="count" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}>
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data?.revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }} />
              <Bar dataKey="revenue" fill="#F59E0B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}>
          <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Top Features Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data?.topFeatures} dataKey="usage" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {data?.topFeatures.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}>
        <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9]">Activity Heatmap (Last 12 Weeks)</h3>
        <div className="flex gap-1">
          {[...Array(12)].map((_, week) => (
            <div key={week} className="flex flex-col gap-1">
              {[...Array(7)].map((_, day) => {
                const value = Math.floor(Math.random() * 50);
                return <HeatmapCell key={day} value={value} max={50} />;
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs text-[#94A3B8]">
          <span>Less</span>
          <div className="flex gap-1">
            {[0.2, 0.4, 0.6, 0.8, 1].map((opacity, i) => (
              <div key={i} className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#3B82F6', opacity }}></div>
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155]" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}>
        <h3 className="text-lg font-semibold mb-4 text-[#F1F5F9] flex items-center gap-2">
          <StatusDot status="online" size="lg" />
          Real-time Activity
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-2 hover:bg-[#334155] rounded-xl transition-colors">
              <StatusDot status={i % 3 === 0 ? 'online' : i % 3 === 1 ? 'warning' : 'online'} />
              <div className="text-sm text-[#94A3B8]">{new Date(Date.now() - i * 60000).toLocaleTimeString()}</div>
              <div className="text-sm text-[#F1F5F9]">User action #{i + 1}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
