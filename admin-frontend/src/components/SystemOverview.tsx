'use client';

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { ProgressRing, StatusDot, MiniSparkline, MiniBarChart } from './Charts';
import { StatCard, cardGradients } from './StatCard';
import { AnimatedNumber, ButtonRipple } from './Animations';
import { motion } from 'framer-motion';

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalConversations: number;
  systemUptime: string;
  serverStatus: 'online' | 'offline';
}

const SystemOverview = forwardRef((props, ref) => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSystemStats();
  }, []);

  const fetchSystemStats = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('http://localhost:5000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching system stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const restartServices = async () => {
    if (!confirm('Restart all services? This may cause brief downtime.')) return;
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/restart', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        alert('Services are restarting...');
      }
    } catch (err) {
      alert('Failed to restart services');
    }
  };

  const backupData = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/backup', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Backup created successfully: ${data.filename}`);
      }
    } catch (err) {
      alert('Backup failed');
    }
  };

  const generateReport = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/report', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `system-report-${Date.now()}.pdf`;
        a.click();
        alert('Report generated successfully');
      }
    } catch (err) {
      alert('Failed to generate report');
    }
  };

  const clearCache = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('http://localhost:5000/api/admin/cache/clear', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (res.ok) {
        alert('Cache cleared successfully');
      }
    } catch (err) {
      alert('Failed to clear cache');
    }
  };

  useImperativeHandle(ref, () => ({
    restart: restartServices,
    backup: backupData,
    generateReport,
    clearCache,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#F1F5F9]">System Overview</h2>

      {/* Stats Cards with Premium Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Total Users"
          value={<AnimatedNumber value={stats?.totalUsers || 0} />}
          trend="12% from last month"
          percentage={75}
          gradient={cardGradients.blue}
          chart={<MiniSparkline data={[45, 52, 48, 61, 55, 58, 65]} color="#fff" height={30} />}
        />
        
        <StatCard
          icon="✅"
          label="Active Users"
          value={<AnimatedNumber value={stats?.activeUsers || 0} />}
          trend="8% increase"
          percentage={85}
          gradient={cardGradients.green}
          chart={<MiniBarChart data={[30, 45, 38, 50, 42, 55, 48]} color="#fff" height={30} />}
        />
        
        <StatCard
          icon="💬"
          label="Conversations"
          value={<AnimatedNumber value={stats?.totalConversations || 0} />}
          trend="15% growth"
          percentage={92}
          gradient={cardGradients.amber}
          chart={<MiniSparkline data={[120, 135, 128, 145, 138, 152, 148]} color="#fff" height={30} />}
        />
        
        <StatCard
          icon="🖥️"
          label="Server Status"
          value={stats?.serverStatus === 'online' ? 'Online' : 'Offline'}
          trend={`Uptime: ${stats?.systemUptime || 'N/A'}`}
          percentage={99}
          gradient={cardGradients.indigo}
        />
      </div>

      {/* System Information with Glassmorphism */}
      <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155] backdrop-blur-md relative" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: 'rgba(30, 41, 59, 0.8)' }}>
        {/* Subtle Grain */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-2xl" 
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
          }}
        />
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4 relative z-10">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          <div>
            <p className="text-sm text-[#94A3B8]">System Uptime</p>
            <p className="text-lg font-medium text-[#F1F5F9]">{stats?.systemUptime || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-[#94A3B8]">Database Status</p>
            <p className="text-lg font-medium text-[#10B981]">Connected</p>
          </div>
          <div>
            <p className="text-sm text-[#94A3B8]">API Status</p>
            <p className="text-lg font-medium text-[#10B981]">Operational</p>
          </div>
          <div>
            <p className="text-sm text-[#94A3B8]">Last Backup</p>
            <p className="text-lg font-medium text-[#F1F5F9]">2 hours ago</p>
          </div>
        </div>
      </div>

      {/* Quick Actions with Glassmorphism */}
      <div className="bg-[#1E293B] p-6 rounded-2xl shadow-xl border border-[#334155] backdrop-blur-md relative" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: 'rgba(30, 41, 59, 0.8)' }}>
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-2xl" 
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
          }}
        />
        <h3 className="text-lg font-semibold text-[#F1F5F9] mb-4 relative z-10">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          <ButtonRipple
            onClick={restartServices}
            className="p-4 border border-[#334155] rounded-xl hover:bg-[#334155] transition-all duration-300 bg-[#1E293B] shadow-lg hover:shadow-xl"
          >
            <div className="text-center">
              <span className="text-2xl">🔄</span>
              <p className="mt-2 text-sm font-medium text-[#F1F5F9]">Restart Services</p>
            </div>
          </ButtonRipple>
          <ButtonRipple
            onClick={backupData}
            className="p-4 border border-[#334155] rounded-xl hover:bg-[#334155] transition-all duration-300 bg-[#1E293B] shadow-lg hover:shadow-xl"
          >
            <div className="text-center">
              <span className="text-2xl">💾</span>
              <p className="mt-2 text-sm font-medium text-[#F1F5F9]">Backup Data</p>
            </div>
          </ButtonRipple>
          <ButtonRipple
            onClick={generateReport}
            className="p-4 border border-[#334155] rounded-xl hover:bg-[#334155] transition-all duration-300 bg-[#1E293B] shadow-lg hover:shadow-xl"
          >
            <div className="text-center">
              <span className="text-2xl">📊</span>
              <p className="mt-2 text-sm font-medium text-[#F1F5F9]">Generate Report</p>
            </div>
          </ButtonRipple>
        </div>
      </div>
    </div>
  );
});

SystemOverview.displayName = 'SystemOverview';

export default SystemOverview;
