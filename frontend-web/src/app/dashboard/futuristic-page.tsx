'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import KPICards from '@/components/KPICards';
import Charts from '@/components/Charts';
import ActivityFeed from '@/components/ActivityFeed';
import AIInsights from '@/components/AIInsights';

export default function FuturisticDashboard() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [greeting, setGreeting] = useState('');
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number}>>([]);

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');
    
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100
    }));
    setParticles(newParticles);
  }, []);

  return (
    <ProtectedRoute>
      <div className="relative min-h-screen overflow-hidden">
        {/* Animated Background Particles */}
        <div className="fixed inset-0 pointer-events-none">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute w-1 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-float opacity-30"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                animationDelay: `${p.id * 0.2}s`,
                animationDuration: `${4 + p.id * 0.3}s`
              }}
            />
          ))}
        </div>

        <div className="flex relative z-10">
          <Sidebar />

          <div className="flex-1 lg:ml-64">
            {/* Futuristic Header */}
            <header className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-90" />
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20" />
              
              <div className="relative px-8 py-8">
                <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center text-4xl animate-pulse-glow">
                        👋
                      </div>
                      <div>
                        <h1 className="text-4xl font-black text-white tracking-tight">
                          {greeting}, <span className="gradient-text bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">{user?.name}</span>
                        </h1>
                        <p className="text-blue-100 text-sm mt-1 font-medium">Real-time Business Intelligence Dashboard</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button className="glass-effect px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 transition-all duration-300 hover:shadow-2xl">
                      <span className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        New Action
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="p-8 space-y-8">
              {/* KPI Cards with 3D Effect */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl blur-2xl opacity-20 animate-pulse-glow" />
                <KPICards />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-effect rounded-3xl p-6 card-hover">
                  <Charts />
                </div>
                
                <div className="space-y-6">
                  <div className="glass-effect rounded-3xl p-6 card-hover">
                    <AIInsights />
                  </div>
                  <div className="glass-effect rounded-3xl p-6 card-hover">
                    <ActivityFeed />
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: '🎯', label: 'Active Goals', value: '12', change: '+8%', color: 'from-blue-500 to-cyan-500' },
                  { icon: '⚡', label: 'Automations', value: '24', change: '+15%', color: 'from-purple-500 to-pink-500' },
                  { icon: '🚀', label: 'Performance', value: '94%', change: '+5%', color: 'from-green-500 to-emerald-500' },
                  { icon: '💎', label: 'Quality Score', value: '98', change: '+2%', color: 'from-orange-500 to-red-500' }
                ].map((stat, i) => (
                  <div key={i} className="glass-effect rounded-2xl p-6 card-hover group">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      {stat.icon}
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                    <div className="text-sm text-gray-400 mb-2">{stat.label}</div>
                    <div className="text-xs text-green-400 font-semibold">{stat.change} vs last month</div>
                  </div>
                ))}
              </div>
            </main>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
