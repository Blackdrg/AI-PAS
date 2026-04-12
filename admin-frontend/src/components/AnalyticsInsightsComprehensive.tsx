'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiTrendingUp, FiTrendingDown, FiUsers, FiActivity, FiDollarSign,
  FiBarChart2, FiPieChart, FiTarget, FiBrain, FiZap, FiEye,
  FiCalendar, FiFilter, FiDownload, FiRefreshCw, FiAlertCircle
} from 'react-icons/fi';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function AnalyticsInsights() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [insights, setInsights] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [activeMetric, setActiveMetric] = useState('users');

  useEffect(() => {
    fetchAnalyticsData();
    fetchAIInsights();
    fetchPredictions();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/analytics?range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setAnalyticsData(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIInsights = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/analytics/insights?range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setInsights(data.insights);
      }
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/analytics/predictions?range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        setPredictions([]);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setPredictions(data.predictions || data.insights?.predictions || []);
      }
    } catch (error) {
      console.error('Failed to fetch predictions:', error);
      setPredictions([]);
    }
  };

  const exportData = async (format = 'csv') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/analytics/export?format=${format}&range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${timeRange}.${format}`;
      a.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        <span className="ml-2 text-white">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Analytics & Insights</h2>
          <p className="text-gray-400 mt-1">AI-powered analytics and predictive insights</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <button
            onClick={() => exportData('csv')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <FiDownload className="w-4 h-4" />
            <span>Export</span>
          </button>
          
          <button
            onClick={fetchAnalyticsData}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* AI Insights Banner */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 backdrop-blur-xl rounded-xl border border-purple-500/30 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FiBrain className="w-6 h-6 text-purple-400" />
            <h3 className="text-xl font-semibold text-white">AI Insights</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.slice(0, 3).map((insight, index) => (
              <div key={index} className="bg-black/20 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <FiZap className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-medium text-yellow-400">{insight.type}</span>
                </div>
                <p className="text-white text-sm mb-2">{insight.prediction}</p>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-400">Confidence:</span>
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${insight.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">{Math.round(insight.confidence * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      {analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <MetricCard
            title="Total Users"
            value="12,543"
            change="+12.5%"
            trend="up"
            icon={FiUsers}
            color="blue"
            isActive={activeMetric === 'users'}
            onClick={() => setActiveMetric('users')}
          />
          <MetricCard
            title="Active Sessions"
            value="3,247"
            change="+8.2%"
            trend="up"
            icon={FiActivity}
            color="green"
            isActive={activeMetric === 'sessions'}
            onClick={() => setActiveMetric('sessions')}
          />
          <MetricCard
            title="Revenue"
            value="$45,678"
            change="+15.3%"
            trend="up"
            icon={FiDollarSign}
            color="purple"
            isActive={activeMetric === 'revenue'}
            onClick={() => setActiveMetric('revenue')}
          />
          <MetricCard
            title="Conversion Rate"
            value="3.4%"
            change="-2.1%"
            trend="down"
            icon={FiTarget}
            color="orange"
            isActive={activeMetric === 'conversion'}
            onClick={() => setActiveMetric('conversion')}
          />
        </div>
      )}

      {/* Charts Grid */}
      {analyticsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">User Growth</h3>
              <FiTrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3B82F6" 
                  fill="url(#userGradient)" 
                />
                <defs>
                  <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Chart */}
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Revenue Trends</h3>
              <FiDollarSign className="w-5 h-5 text-purple-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8B5CF6" 
                  strokeWidth={3}
                  dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Feature Usage */}
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Feature Usage</h3>
              <FiBarChart2 className="w-5 h-5 text-blue-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.topFeatures}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="usage" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Conversation Stats */}
          <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Daily Conversations</h3>
              <FiActivity className="w-5 h-5 text-green-400" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.conversationStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#10B981" 
                  fill="url(#conversationGradient)" 
                />
                <defs>
                  <linearGradient id="conversationGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Predictions & Anomalies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Predictions */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FiBrain className="w-6 h-6 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">AI Predictions</h3>
          </div>
          <div className="space-y-4">
            {predictions.map((prediction, index) => (
              <div key={index} className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">{prediction.type}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    prediction.confidence > 0.8 ? 'bg-green-500/20 text-green-400' :
                    prediction.confidence > 0.6 ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {Math.round(prediction.confidence * 100)}% confidence
                  </span>
                </div>
                <p className="text-gray-300 text-sm mb-3">{prediction.prediction}</p>
                <div className="flex flex-wrap gap-2">
                  {prediction.factors.map((factor, idx) => (
                    <span key={idx} className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded text-xs">
                      {factor}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Anomalies */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FiAlertCircle className="w-6 h-6 text-orange-400" />
            <h3 className="text-lg font-semibold text-white">Anomaly Detection</h3>
          </div>
          <div className="space-y-4">
            {insights.anomalies?.map((anomaly, index) => (
              <div key={index} className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-3 h-3 rounded-full ${
                    anomaly.severity === 'high' ? 'bg-red-500' :
                    anomaly.severity === 'medium' ? 'bg-yellow-500' :
                    'bg-blue-500'
                  }`} />
                  <span className="text-white font-medium">{anomaly.type}</span>
                  <span className="text-gray-400 text-sm">
                    {new Date(anomaly.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-300 text-sm">{anomaly.description}</p>
              </div>
            )) || (
              <div className="text-center text-gray-400 py-8">
                <FiEye className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No anomalies detected</p>
                <p className="text-sm">System is operating normally</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {insights.recommendations && (
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FiTarget className="w-6 h-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">AI Recommendations</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.recommendations.map((recommendation, index) => (
              <div key={index} className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <FiZap className="w-4 h-4 text-yellow-400" />
                  <span className="text-white font-medium">Recommendation {index + 1}</span>
                </div>
                <p className="text-gray-300 text-sm">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, change, trend, icon: Icon, color, isActive, onClick }) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400',
    orange: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 text-orange-400'
  };

  const TrendIcon = trend === 'up' ? FiTrendingUp : FiTrendingDown;
  const trendColor = trend === 'up' ? 'text-green-400' : 'text-red-400';

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-xl rounded-xl border p-6 cursor-pointer transition-all ${
        isActive ? 'ring-2 ring-white/20' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8" />
        <div className="flex items-center space-x-1">
          <TrendIcon className={`w-4 h-4 ${trendColor}`} />
          <span className={`text-sm font-medium ${trendColor}`}>{change}</span>
        </div>
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-gray-300 text-sm">{title}</div>
      </div>
    </motion.div>
  );
}