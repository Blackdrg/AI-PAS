'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts';
import axios from 'axios';

interface ChartData {
  conversations: Array<{ date: string; count: number }>;
  leads: Array<{ date: string; count: number }>;
  automation: Array<{ date: string; success: number; total: number }>;
  conversionRate: Array<{ date: string; rate: number }>;
  leadStatusDistribution: Array<{ name: string; value: number }>;
}

interface ChartsProps {
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Charts({ dateRange }: ChartsProps) {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/dashboard/charts', {
          headers: { Authorization: `Bearer ${token}` },
          params: dateRange
        });
        setChartData(response.data);
      } catch (error) {
        console.error('Error fetching chart data:', error);
        setChartData({
          conversations: [
            { date: 'Mon', count: 120 },
            { date: 'Tue', count: 150 },
            { date: 'Wed', count: 180 },
            { date: 'Thu', count: 200 },
            { date: 'Fri', count: 220 },
            { date: 'Sat', count: 250 },
            { date: 'Sun', count: 280 },
          ],
          leads: [
            { date: 'Mon', count: 10 },
            { date: 'Tue', count: 15 },
            { date: 'Wed', count: 12 },
            { date: 'Thu', count: 18 },
            { date: 'Fri', count: 22 },
            { date: 'Sat', count: 25 },
            { date: 'Sun', count: 30 },
          ],
          automation: [
            { date: 'Mon', success: 85, total: 100 },
            { date: 'Tue', success: 90, total: 105 },
            { date: 'Wed', success: 88, total: 110 },
            { date: 'Thu', success: 92, total: 115 },
            { date: 'Fri', success: 95, total: 120 },
            { date: 'Sat', success: 93, total: 125 },
            { date: 'Sun', success: 96, total: 130 },
          ],
          conversionRate: [
            { date: 'Mon', rate: 15 },
            { date: 'Tue', rate: 20 },
            { date: 'Wed', rate: 18 },
            { date: 'Thu', rate: 25 },
            { date: 'Fri', rate: 22 },
            { date: 'Sat', rate: 30 },
            { date: 'Sun', rate: 28 },
          ],
          leadStatusDistribution: [
            { name: 'New', value: 400 },
            { name: 'Contacted', value: 300 },
            { name: 'Converted', value: 300 },
            { name: 'Lost', value: 200 },
          ],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!chartData) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <div className="bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-blue-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">💬</span>
          Conversations Over Time
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData.conversations}>
            <defs>
              <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorConv)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-br from-white to-green-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-green-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">👥</span>
          Leads Generated
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData.leads}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-purple-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">📈</span>
          Conversion Rate
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData.conversionRate}>
            <defs>
              <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis unit="%" stroke="#6b7280" />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            <Area type="monotone" dataKey="rate" stroke="#8b5cf6" fill="url(#colorRate)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-br from-white to-orange-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-orange-100 dark:border-gray-700 hover:shadow-2xl transition-shadow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🧩</span>
          Lead Status
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData.leadStatusDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={90}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {chartData.leadStatusDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-gradient-to-br from-white to-yellow-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl shadow-lg border border-yellow-100 dark:border-gray-700 lg:col-span-2 hover:shadow-2xl transition-shadow">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">⚙️</span>
          Automation Performance
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData.automation}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            <Legend />
            <Line type="monotone" dataKey="success" stroke="#10b981" strokeWidth={3} name="Success" dot={{ r: 5 }} />
            <Line type="monotone" dataKey="total" stroke="#f59e0b" strokeWidth={3} name="Total" dot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
