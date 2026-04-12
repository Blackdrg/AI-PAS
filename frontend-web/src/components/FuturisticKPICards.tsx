'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

export default function FuturisticKPICards() {
  const [stats, setStats] = useState({
    totalLeads: 0,
    activeConversations: 0,
    conversionRate: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/dashboard/stats`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    {
      title: 'Total Leads',
      value: stats.totalLeads,
      icon: '🎯',
      gradient: 'from-blue-500 via-blue-600 to-cyan-500',
      glow: 'rgba(59, 130, 246, 0.5)',
      prefix: '',
      suffix: '',
      trend: '+12%'
    },
    {
      title: 'Active Conversations',
      value: stats.activeConversations,
      icon: '💬',
      gradient: 'from-purple-500 via-purple-600 to-pink-500',
      glow: 'rgba(168, 85, 247, 0.5)',
      prefix: '',
      suffix: '',
      trend: '+8%'
    },
    {
      title: 'Conversion Rate',
      value: stats.conversionRate,
      icon: '📈',
      gradient: 'from-green-500 via-emerald-600 to-teal-500',
      glow: 'rgba(16, 185, 129, 0.5)',
      prefix: '',
      suffix: '%',
      trend: '+5%'
    },
    {
      title: 'Total Revenue',
      value: stats.totalRevenue,
      icon: '💰',
      gradient: 'from-orange-500 via-red-600 to-pink-500',
      glow: 'rgba(249, 115, 22, 0.5)',
      prefix: '$',
      suffix: '',
      trend: '+18%'
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-effect rounded-3xl p-6 h-48 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpis.map((kpi, index) => (
        <div
          key={index}
          className="relative group"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          {/* Glow Effect */}
          <div
            className="absolute -inset-0.5 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"
            style={{
              background: `linear-gradient(135deg, ${kpi.glow}, transparent)`,
            }}
          />

          {/* Card */}
          <div className="relative glass-effect rounded-3xl p-6 h-full overflow-hidden group-hover:scale-105 transition-all duration-500">
            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-br from-white to-transparent" />
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id={`grid-${index}`} width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#grid-${index})`} />
              </svg>
            </div>

            {/* Icon */}
            <div className="relative mb-4">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center text-3xl shadow-2xl group-hover:rotate-12 transition-transform duration-500`}
                style={{
                  boxShadow: `0 10px 40px ${kpi.glow}`,
                }}
              >
                {kpi.icon}
              </div>
            </div>

            {/* Content */}
            <div className="relative">
              <div className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-2">
                {kpi.title}
              </div>
              
              <div className="flex items-baseline gap-2 mb-3">
                <div className={`text-4xl font-black bg-gradient-to-r ${kpi.gradient} bg-clip-text text-transparent`}>
                  {kpi.prefix}{typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}{kpi.suffix}
                </div>
              </div>

              {/* Trend Indicator */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/20 text-green-400 text-xs font-bold">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  {kpi.trend}
                </div>
                <span className="text-xs text-gray-500">vs last month</span>
              </div>
            </div>

            {/* Shimmer Effect */}
            <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          </div>
        </div>
      ))}
    </div>
  );
}
