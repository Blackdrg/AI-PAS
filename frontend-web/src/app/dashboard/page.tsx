'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import RealEstateKPICards from '@/components/RealEstateKPICards';
import LeadsTable from '@/components/LeadsTable';
import { Loader2 } from 'lucide-react';
import api from '@/lib/api';

interface DashboardStats {
  todayLeads: number;
  avgResponseTime: number; // seconds
  hotLeadsCount: number;
  conversionRate: number; // percentage
  revenueForecast: number; // INR
  weeklyConversion: number;
  monthlyGrowth: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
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
      <ProtectedRoute>
        <div className="flex h-screen items-center justify-center bg-gray-50">
          <Loader2 className="h-12 w-12 animate-spin text-[#2563EB]" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        
        <main className="flex-1 flex flex-col overflow-hidden lg:ml-64">
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Sales Pipeline
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Track your real estate leads and close more deals
                  </p>
                </div>
                <div className="flex gap-3">
                  <button className="bg-[#2563EB] text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Lead
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
              
              {/* KPI Cards */}
              <RealEstateKPICards stats={stats} loading={loading} />

              {/* Leads Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">Recent Leads</h2>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
                      Filter
                    </button>
                    <button className="px-4 py-2 text-sm font-medium text-[#2563EB] bg-blue-50 rounded-lg hover:bg-blue-100 transition">
                      View All
                    </button>
                  </div>
                </div>
                <LeadsTable />
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white">
                  <h3 className="font-bold text-lg mb-2">⚡ Quick Action: Call Hot Leads</h3>
                  <p className="text-blue-100 mb-4">You have 3 leads with score >80. Call them now.</p>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition">
                    View Hot Leads
                  </button>
                </div>
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-xl text-white">
                  <h3 className="font-bold text-lg mb-2">📅 Schedule Site Visits</h3>
                  <p className="text-emerald-100 mb-4">2 leads requested site visits this week.</p>
                  <button className="bg-white text-emerald-600 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-50 transition">
                    Open Calendar
                  </button>
                </div>
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-xl text-white">
                  <h3 className="font-bold text-lg mb-2">📊 View Reports</h3>
                  <p className="text-amber-100 mb-4">Conversion rate increased 35% this month.</p>
                  <button className="bg-white text-amber-600 px-4 py-2 rounded-lg font-semibold hover:bg-amber-50 transition">
                    See Analytics
                  </button>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
