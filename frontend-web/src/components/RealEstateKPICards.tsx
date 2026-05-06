'use client';

import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Target, 
  Users, 
  DollarSign,
  Loader2 
} from 'lucide-react';
import api from '@/lib/api';

interface DashboardStats {
  todayLeads: number;
  avgResponseTime: number;
  hotLeadsCount: number;
  conversionRate: number;
  revenueForecast: number;
  weeklyConversion?: number;
  monthlyGrowth?: number;
}

interface RealEstateKPICardsProps {
  stats?: DashboardStats | null;
  loading?: boolean;
}

export default function RealEstateKPICards({ stats: propStats, loading: propLoading }: RealEstateKPICardsProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(propLoading || true);

  useEffect(() => {
    if (propStats) {
      setStats(propStats);
      setLoading(false);
      return;
    }

    fetchStats();
  }, [propStats]);

  const fetchStats = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      // Fallback demo data
      setStats({
        todayLeads: 12,
        avgResponseTime: 24,
        hotLeadsCount: 5,
        conversionRate: 4.2,
        revenueForecast: 1250000,
        weeklyConversion: 0.8,
        monthlyGrowth: 15
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const kpis = [
    {
      title: "Today's Leads",
      value: stats.todayLeads,
      icon: <Users className="w-6 h-6" />,
      color: "bg-blue-500",
      change: "+12%",
      positive: true
    },
    {
      title: "Avg Response Time",
      value: `${Math.round(stats.avgResponseTime)}s`,
      icon: <Clock className="w-6 h-6" />,
      color: "bg-emerald-500",
      target: "< 30s",
      status: stats.avgResponseTime < 30 ? 'good' : 'warning'
    },
    {
      title: 'Hot Leads (Score >80)',
      value: stats.hotLeadsCount,
      icon: <Target className="w-6 h-6" />,
      color: 'bg-amber-500',
      change: 'Needs attention'
    },
    {
      title: 'Conversion Rate',
      value: `${stats.conversionRate.toFixed(1)}%`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-purple-500',
      change: stats.weeklyConversion ? `+${stats.weeklyConversion.toFixed(1)}% this week` : 'N/A',
      positive: true
    },
    {
      title: 'Revenue Forecast',
      value: stats.revenueForecast >= 100000 
        ? `₹${(stats.revenueForecast / 100000).toFixed(1)}L` 
        : `₹${(stats.revenueForecast / 1000).toFixed(0)}K`,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'bg-emerald-500',
      change: stats.monthlyGrowth ? `+${stats.monthlyGrowth.toFixed(0)}% growth` : 'N/A',
      positive: true
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {kpis.map((kpi, index) => (
        <div
          key={index}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-lg ${kpi.color} text-white`}>
              {kpi.icon}
            </div>
            {kpi.change && (
              <div className={`flex items-center text-sm font-medium ${
                kpi.positive ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {kpi.positive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {kpi.change}
              </div>
            )}
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">{kpi.title}</h3>
          <p className="text-3xl font-bold text-gray-900">{kpi.value}</p>
          {kpi.target && (
            <p className={`text-sm mt-2 ${kpi.status === 'good' ? 'text-emerald-600' : 'text-amber-600'}`}>
              Target: {kpi.target}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
