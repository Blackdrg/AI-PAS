'use client';

import { useState, useEffect } from 'react';
import { useConfig } from '@/context/ConfigContext';
import { useAuth } from '@/context/AuthContext';
import io from 'socket.io-client';

export default function EnhancedDashboard() {
  const { config } = useConfig();
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initialize WebSocket
    const newSocket = io(config.wsUrl);
    setSocket(newSocket);

    // Real-time updates
    newSocket.on('dashboard_update', (data) => {
      fetchMetrics();
    });

    newSocket.on('anomaly_alert', (alert) => {
      setAlerts(prev => [alert, ...prev.slice(0, 4)]);
    });

    fetchMetrics();
    fetchAiInsights();

    return () => newSocket.close();
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${config.apiBaseUrl}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Metrics fetch error:', error);
    }
  };

  const fetchAiInsights = async () => {
    if (!config.features.ai) return;
    
    try {
      const response = await fetch(`${config.apiBaseUrl}/api/insights`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setAiInsights(data.insights || []);
    } catch (error) {
      console.error('AI insights error:', error);
    }
  };

  const MetricCard = ({ title, value, change, icon, color }) => (
    <div className="bg-white rounded-lg shadow p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '↗' : '↘'} {Math.abs(change)}%
            </p>
          )}
        </div>
        <div className="text-3xl" style={{ color }}>{icon}</div>
      </div>
    </div>
  );

  const AlertItem = ({ alert }) => (
    <div className={`p-3 rounded border-l-4 ${
      alert.level === 'Critical' ? 'border-red-500 bg-red-50' :
      alert.level === 'Medium' ? 'border-yellow-500 bg-yellow-50' :
      'border-blue-500 bg-blue-50'
    }`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium text-sm">{alert.activity}</p>
          <p className="text-xs text-gray-600">{alert.explanation}</p>
        </div>
        <span className={`px-2 py-1 rounded text-xs ${
          alert.level === 'Critical' ? 'bg-red-100 text-red-800' :
          alert.level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {alert.level}
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: config.colors.primary }}>
                {config.companyName}
              </h1>
              <p className="text-gray-600">{config.tagline}</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
              <div className="w-8 h-8 rounded-full" style={{ backgroundColor: config.colors.primary }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Leads"
            value={metrics.totalLeads || 0}
            change={12}
            icon="👥"
            color={config.colors.primary}
          />
          <MetricCard
            title="Conversion Rate"
            value={`${metrics.conversionRate || 0}%`}
            change={5}
            icon="📈"
            color={config.colors.secondary}
          />
          <MetricCard
            title="AI Score Avg"
            value={metrics.avgLeadScore || 0}
            change={-2}
            icon="🤖"
            color={config.colors.accent}
          />
          <MetricCard
            title="Response Time"
            value={`${metrics.avgResponseTime || 0}h`}
            change={-15}
            icon="⚡"
            color={config.colors.secondary}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* AI Insights */}
          {config.features.ai && (
            <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4" style={{ color: config.colors.dark }}>
                🤖 AI Insights
              </h2>
              <div className="space-y-4">
                {aiInsights.map((insight, index) => (
                  <div key={index} className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <p className="text-sm text-gray-700">{insight}</p>
                  </div>
                ))}
                {aiInsights.length === 0 && (
                  <p className="text-gray-500 text-center py-8">AI is analyzing your data...</p>
                )}
              </div>
            </div>
          )}

          {/* Recent Alerts */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: config.colors.dark }}>
              🚨 Recent Alerts
            </h2>
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <AlertItem key={index} alert={alert} />
              ))}
              {alerts.length === 0 && (
                <p className="text-gray-500 text-center py-4">No recent alerts</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4" style={{ color: config.colors.dark }}>
            ⚡ Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors">
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm font-medium">Generate Report</div>
            </button>
            <button className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-green-500 transition-colors">
              <div className="text-2xl mb-2">👤</div>
              <div className="text-sm font-medium">Add Lead</div>
            </button>
            <button className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-yellow-500 transition-colors">
              <div className="text-2xl mb-2">🔧</div>
              <div className="text-sm font-medium">Settings</div>
            </button>
            <button className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-purple-500 transition-colors">
              <div className="text-2xl mb-2">💬</div>
              <div className="text-sm font-medium">AI Chat</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}