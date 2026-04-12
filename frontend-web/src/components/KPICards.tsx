'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface KPI {
  title: string;
  value: string | number;
  change: string;
  icon: string;
}

interface KPICardsProps {
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

export default function KPICards({ dateRange }: KPICardsProps) {
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/dashboard/kpis', {
          headers: { Authorization: `Bearer ${token}` },
          params: dateRange
        });
        setKpis(response.data);
      } catch (error) {
        console.error('Error fetching KPIs:', error);
        // Fallback data
        setKpis([
          { title: 'Total Conversations', value: '1,234', change: '+12%', icon: '💬' },
          { title: 'New Leads', value: '89', change: '+8%', icon: '👥' },
          { title: 'Automation Success Rate', value: '94%', change: '+2%', icon: '⚙️' },
          { title: 'Revenue Generated', value: '$12,345', change: '+15%', icon: '💰' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchKPIs();
  }, [dateRange]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {kpis.map((kpi, index) => (
        <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">{kpi.title}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{kpi.value}</p>
              <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                kpi.change.startsWith('+')
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              }`}>
                <svg className={`w-3 h-3 mr-1 ${kpi.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`} fill="currentColor" viewBox="0 0 20 20">
                  {kpi.change.startsWith('+') ? (
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                  ) : (
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-3.707-8.293l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 10.586V7a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
                  )}
                </svg>
                {kpi.change} from last month
              </div>
            </div>
            <div className="ml-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-xl">{kpi.icon}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
