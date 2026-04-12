'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiMonitor, FiCpu, FiHardDrive, FiWifi, FiDatabase, FiServer,
  FiActivity, FiAlertTriangle, FiCheckCircle, FiXCircle, FiClock,
  FiRefreshCw, FiSettings, FiZap, FiTrendingUp, FiTrendingDown,
  FiThermometer, FiMemoryStick, FiGlobe, FiShield
} from 'react-icons/fi';
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function SystemMonitoring() {
  const [metrics, setMetrics] = useState(null);
  const [healthStatus, setHealthStatus] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [services, setServices] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetchSystemMetrics();
    fetchHealthStatus();
    fetchAlerts();
    fetchServices();
    fetchHistoricalData();

    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        fetchSystemMetrics();
        fetchHealthStatus();
      }, 5000); // Update every 5 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [autoRefresh]);

  const fetchSystemMetrics = async () => {
    try {
      const response = await fetch('/api/admin/system/metrics');
      const data = await response.json();
      if (data.success) {
        setMetrics(data.metrics);
        // Add to historical data
        setHistoricalData(prev => {
          const newData = [...prev, {
            timestamp: new Date().toLocaleTimeString(),
            cpu: data.metrics.cpu.usage,
            memory: data.metrics.memory.percentage,
            disk: data.metrics.disk.percentage
          }];
          return newData.slice(-20); // Keep last 20 data points
        });
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHealthStatus = async () => {
    try {
      const response = await fetch('/api/admin/system/health');
      const data = await response.json();
      if (data.success) {
        setHealthStatus(data.health);
      }
    } catch (error) {
      console.error('Failed to fetch health status:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/admin/system/alerts');
      const data = await response.json();
      if (data.success) {
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/admin/system/services');
      const data = await response.json();
      if (data.success) {
        setServices(data.services);
      }
    } catch (error) {
      console.error('Failed to fetch services:', error);
    }
  };

  const fetchHistoricalData = async () => {
    try {
      const response = await fetch('/api/admin/system/historical?hours=1');
      const data = await response.json();
      if (data.success) {
        setHistoricalData(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch historical data:', error);
    }
  };

  const restartService = async (serviceName) => {
    try {
      const response = await fetch(`/api/admin/system/services/${serviceName}/restart`, {
        method: 'POST'
      });
      if (response.ok) {
        fetchServices();
      }
    } catch (error) {
      console.error('Failed to restart service:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <span className="ml-2 text-white">Loading system metrics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">System Monitoring</h2>
          <p className="text-gray-400 mt-1">Real-time system performance and health monitoring</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              autoRefresh 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
          >
            <FiRefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span>{autoRefresh ? 'Auto Refresh ON' : 'Auto Refresh OFF'}</span>
          </button>
          
          <button
            onClick={fetchSystemMetrics}
            className="flex items-center space-x-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Refresh Now</span>
          </button>
        </div>
      </div>

      {/* System Health Overview */}
      {healthStatus && (
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FiMonitor className="w-6 h-6 text-orange-400" />
              <h3 className="text-xl font-semibold text-white">System Health</h3>
            </div>
            <div className="flex items-center space-x-2">
              {healthStatus.status === 'healthy' ? (
                <FiCheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <FiXCircle className="w-5 h-5 text-red-400" />
              )}
              <span className={`font-medium ${
                healthStatus.status === 'healthy' ? 'text-green-400' : 'text-red-400'
              }`}>
                {healthStatus.status.toUpperCase()}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(healthStatus.services).map(([service, data]) => (
              <ServiceCard
                key={service}
                name={service}
                status={data.status}
                responseTime={data.responseTime}
                onRestart={() => restartService(service)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Real-time Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="CPU Usage"
            value={`${metrics.cpu.usage.toFixed(1)}%`}
            icon={FiCpu}
            color="blue"
            percentage={metrics.cpu.usage}
            details={`${metrics.cpu.cores} cores • Load: ${metrics.cpu.loadAverage[0].toFixed(2)}`}
          />
          <MetricCard
            title="Memory Usage"
            value={`${metrics.memory.percentage.toFixed(1)}%`}
            icon={FiMemoryStick}
            color="green"
            percentage={metrics.memory.percentage}
            details={`${(metrics.memory.used / 1024 / 1024 / 1024).toFixed(1)}GB / ${(metrics.memory.total / 1024 / 1024 / 1024).toFixed(1)}GB`}
          />
          <MetricCard
            title="Disk Usage"
            value={`${metrics.disk.percentage}%`}
            icon={FiHardDrive}
            color="purple"
            percentage={metrics.disk.percentage}
            details={`${(metrics.disk.used / 1024 / 1024 / 1024).toFixed(1)}GB / ${(metrics.disk.total / 1024 / 1024 / 1024).toFixed(1)}GB`}
          />
        </div>
      )}

      {/* Historical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPU & Memory Chart */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">CPU & Memory Usage</h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-300">CPU</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-300">Memory</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="timestamp" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Line type="monotone" dataKey="cpu" stroke="#3B82F6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="memory" stroke="#10B981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Network & Disk I/O */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">Network & Disk I/O</h3>
            <FiActivity className="w-5 h-5 text-purple-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <FiWifi className="w-5 h-5 text-blue-400" />
                <span className="text-white">Network In</span>
              </div>
              <span className="text-white font-mono">
                {metrics ? `${(metrics.network.bytesIn / 1024 / 1024).toFixed(2)} MB/s` : '0 MB/s'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <FiWifi className="w-5 h-5 text-green-400" />
                <span className="text-white">Network Out</span>
              </div>
              <span className="text-white font-mono">
                {metrics ? `${(metrics.network.bytesOut / 1024 / 1024).toFixed(2)} MB/s` : '0 MB/s'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <FiDatabase className="w-5 h-5 text-purple-400" />
                <span className="text-white">Database Connections</span>
              </div>
              <span className="text-white font-mono">
                {metrics ? metrics.database.connections : '0'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center space-x-3">
                <FiGlobe className="w-5 h-5 text-orange-400" />
                <span className="text-white">API Requests</span>
              </div>
              <span className="text-white font-mono">
                {metrics ? `${metrics.api.totalRequests}/min` : '0/min'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts & Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Alerts */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FiAlertTriangle className="w-6 h-6 text-red-400" />
            <h3 className="text-lg font-semibold text-white">System Alerts</h3>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {alerts.length > 0 ? alerts.map((alert, index) => (
              <AlertItem key={index} alert={alert} />
            )) : (
              <div className="text-center text-gray-400 py-8">
                <FiCheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No active alerts</p>
                <p className="text-sm">System is running smoothly</p>
              </div>
            )}
          </div>
        </div>

        {/* Service Status */}
        <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FiServer className="w-6 h-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Service Status</h3>
          </div>
          <div className="space-y-3">
            {services.map((service, index) => (
              <ServiceStatusItem 
                key={index} 
                service={service} 
                onRestart={() => restartService(service.name)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, icon: Icon, color, percentage, details }) {
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-400',
    orange: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 text-orange-400'
  };

  const getStatusColor = (percentage) => {
    if (percentage > 90) return 'text-red-400';
    if (percentage > 70) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-xl rounded-xl border p-6`}
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8" />
        <span className={`text-2xl font-bold ${getStatusColor(percentage)}`}>
          {value}
        </span>
      </div>
      
      <div className="space-y-3">
        <h3 className="text-white font-semibold">{title}</h3>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              percentage > 90 ? 'bg-red-500' :
              percentage > 70 ? 'bg-yellow-500' :
              'bg-green-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        
        <p className="text-gray-300 text-sm">{details}</p>
      </div>
    </motion.div>
  );
}

// Service Card Component
function ServiceCard({ name, status, responseTime, onRestart }) {
  const isOnline = status === 'up';
  
  return (
    <div className="bg-white/5 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          {isOnline ? (
            <FiCheckCircle className="w-5 h-5 text-green-400" />
          ) : (
            <FiXCircle className="w-5 h-5 text-red-400" />
          )}
          <span className="text-white font-medium capitalize">{name}</span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          isOnline ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {status.toUpperCase()}
        </span>
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">Response Time:</span>
        <span className="text-white font-mono">{responseTime.toFixed(2)}ms</span>
      </div>
      
      {!isOnline && (
        <button
          onClick={onRestart}
          className="w-full mt-3 px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
        >
          Restart Service
        </button>
      )}
    </div>
  );
}

// Alert Item Component
function AlertItem({ alert }) {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-400 bg-red-500/20';
      case 'WARNING': return 'text-yellow-400 bg-yellow-500/20';
      case 'INFO': return 'text-blue-400 bg-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="bg-white/5 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
          {alert.severity}
        </span>
        <span className="text-gray-400 text-xs">
          {new Date(alert.timestamp).toLocaleTimeString()}
        </span>
      </div>
      <p className="text-white text-sm">{alert.message}</p>
    </div>
  );
}

// Service Status Item Component
function ServiceStatusItem({ service, onRestart }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
      <div className="flex items-center space-x-3">
        {service.status === 'online' ? (
          <FiCheckCircle className="w-4 h-4 text-green-400" />
        ) : (
          <FiXCircle className="w-4 h-4 text-red-400" />
        )}
        <span className="text-white">{service.name}</span>
      </div>
      
      <div className="flex items-center space-x-3">
        <span className="text-gray-400 text-sm">
          {Math.floor(service.uptime / 3600)}h uptime
        </span>
        {service.status !== 'online' && (
          <button
            onClick={onRestart}
            className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
          >
            Restart
          </button>
        )}
      </div>
    </div>
  );
}