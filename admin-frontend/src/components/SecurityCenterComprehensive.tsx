'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiShield, FiAlertTriangle, FiEye, FiLock, FiUnlock, FiActivity,
  FiMapPin, FiClock, FiUser, FiServer, FiWifi, FiDatabase,
  FiRefreshCw, FiFilter, FiDownload, FiSettings, FiTarget,
  FiZap, FiTrendingUp, FiTrendingDown, FiCheckCircle, FiXCircle
} from 'react-icons/fi';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export default function SecurityCenter() {
  const [securityData, setSecurityData] = useState(null);
  const [threats, setThreats] = useState([]);
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [securitySettings, setSecuritySettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [threatFilters, setThreatFilters] = useState({
    severity: '',
    status: '',
    type: ''
  });

  useEffect(() => {
    fetchSecurityData();
    fetchThreats();
    fetchBlockedIPs();
    fetchSecuritySettings();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      fetchSecurityData();
      fetchThreats();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchSecurityData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/security/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setSecurityData(data.securityStats);
      }
    } catch (error) {
      console.error('Failed to fetch security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchThreats = async () => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams(threatFilters);
      const response = await fetch(`${API_BASE_URL}/api/admin/security/events?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        setThreats([]);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setThreats(data.events || data.recentEvents || []);
      }
    } catch (error) {
      console.error('Failed to fetch threats:', error);
      setThreats([]);
    }
  };

  const fetchBlockedIPs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/security/blocked-ips`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        setBlockedIPs([]);
        return;
      }
      const data = await response.json();
      if (data.success) {
        setBlockedIPs(data.blockedIPs || []);
      }
    } catch (error) {
      console.error('Failed to fetch blocked IPs:', error);
      setBlockedIPs([]);
    }
  };

  const fetchSecuritySettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/settings?category=SECURITY`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setSecuritySettings(data.settings.SECURITY || {});
      }
    } catch (error) {
      console.error('Failed to fetch security settings:', error);
    }
  };

  const handleThreatAction = async (threatId, action) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/security/events/${threatId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: action })
      });
      
      if (response.ok) {
        fetchThreats();
      }
    } catch (error) {
      console.error('Failed to update threat:', error);
    }
  };

  const blockIP = async (ipAddress) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/security/block-ip`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ipAddress })
      });
      
      if (response.ok) {
        fetchBlockedIPs();
      }
    } catch (error) {
      console.error('Failed to block IP:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Security Overview', icon: FiShield },
    { id: 'threats', label: 'Threat Monitor', icon: FiAlertTriangle },
    { id: 'access', label: 'Access Control', icon: FiLock },
    { id: 'monitoring', label: 'Real-time Monitor', icon: FiActivity },
    { id: 'settings', label: 'Security Settings', icon: FiSettings }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        <span className="ml-2 text-white">Loading security data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Security Center</h2>
          <p className="text-gray-400 mt-1">Monitor threats and manage security controls</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchSecurityData}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Security Status Cards */}
      {securityData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <SecurityCard
            title="Active Threats"
            value={securityData.threats.open}
            total={securityData.threats.total}
            icon={FiAlertTriangle}
            color="red"
            trend="up"
          />
          <SecurityCard
            title="Critical Alerts"
            value={securityData.threats.critical}
            total={securityData.threats.total}
            icon={FiZap}
            color="orange"
            trend="down"
          />
          <SecurityCard
            title="Blocked IPs"
            value={securityData.blockedIPs?.length || 0}
            total="24h"
            icon={FiShield}
            color="blue"
            trend="stable"
          />
          <SecurityCard
            title="Risk Score"
            value={securityData.riskScore}
            total="100"
            icon={FiTarget}
            color={securityData.riskScore > 70 ? 'red' : securityData.riskScore > 40 ? 'yellow' : 'green'}
            trend="down"
          />
        </div>
      )}

      {/* Tabs */}
      <div className="bg-black/20 backdrop-blur-xl rounded-xl border border-white/10">
        <div className="border-b border-white/10">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-red-500 text-red-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderTabContent(activeTab, {
                securityData,
                threats,
                blockedIPs,
                securitySettings,
                threatFilters,
                setThreatFilters,
                handleThreatAction,
                blockIP
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Security Card Component
function SecurityCard({ title, value, total, icon: Icon, color, trend }) {
  const colorClasses = {
    red: 'from-red-500/20 to-red-600/20 border-red-500/30 text-red-400',
    orange: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 text-orange-400',
    blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-400',
    green: 'from-green-500/20 to-green-600/20 border-green-500/30 text-green-400',
    yellow: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 text-yellow-400'
  };

  const TrendIcon = trend === 'up' ? FiTrendingUp : trend === 'down' ? FiTrendingDown : FiActivity;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-xl rounded-xl border p-6`}
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8" />
        <TrendIcon className={`w-5 h-5 ${
          trend === 'up' ? 'text-red-400' : 
          trend === 'down' ? 'text-green-400' : 
          'text-gray-400'
        }`} />
      </div>
      <div className="flex items-baseline space-x-2 mb-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-gray-300 text-sm">/ {total}</span>
      </div>
      <h3 className="text-white font-semibold">{title}</h3>
    </motion.div>
  );
}

// Tab Content Renderer
function renderTabContent(activeTab, props) {
  switch (activeTab) {
    case 'overview':
      return <SecurityOverview {...props} />;
    case 'threats':
      return <ThreatMonitor {...props} />;
    case 'access':
      return <AccessControl {...props} />;
    case 'monitoring':
      return <RealTimeMonitor {...props} />;
    case 'settings':
      return <SecuritySettings {...props} />;
    default:
      return <SecurityOverview {...props} />;
  }
}

// Security Overview Component
function SecurityOverview({ securityData, threats }) {
  const recentThreats = threats?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Timeline */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Recent Security Events</h3>
          <div className="space-y-3">
            {recentThreats.map((threat, index) => (
              <div key={threat.id || index} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                <div className={`w-3 h-3 rounded-full ${
                  threat.severity === 'CRITICAL' ? 'bg-red-500' :
                  threat.severity === 'HIGH' ? 'bg-orange-500' :
                  threat.severity === 'MEDIUM' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <div className="text-white font-medium">{threat.type}</div>
                  <div className="text-gray-400 text-sm">{threat.ipAddress}</div>
                </div>
                <div className="text-gray-400 text-sm">
                  {new Date(threat.createdAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security Metrics */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Security Metrics</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Failed Login Attempts</span>
              <span className="text-white font-mono">127</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Suspicious Activities</span>
              <span className="text-white font-mono">23</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Blocked Requests</span>
              <span className="text-white font-mono">1,456</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Active Sessions</span>
              <span className="text-white font-mono">89</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Threat Monitor Component
function ThreatMonitor({ threats, threatFilters, setThreatFilters, handleThreatAction }) {
  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center space-x-4">
        <select
          value={threatFilters.severity}
          onChange={(e) => setThreatFilters({ ...threatFilters, severity: e.target.value })}
          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        
        <select
          value={threatFilters.status}
          onChange={(e) => setThreatFilters({ ...threatFilters, status: e.target.value })}
          className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Threats Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-white/5">
            <tr>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Threat</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Severity</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Source</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Time</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Status</th>
              <th className="px-4 py-3 text-left text-gray-300 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {threats.map((threat, index) => (
              <ThreatRow
                key={threat.id || index}
                threat={threat}
                onAction={handleThreatAction}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Threat Row Component
function ThreatRow({ threat, onAction }) {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500/20 text-red-400';
      case 'HIGH': return 'bg-orange-500/20 text-orange-400';
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-400';
      default: return 'bg-blue-500/20 text-blue-400';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return 'bg-red-500/20 text-red-400';
      case 'INVESTIGATING': return 'bg-yellow-500/20 text-yellow-400';
      case 'RESOLVED': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <tr className="hover:bg-white/5 transition-colors">
      <td className="px-4 py-3">
        <div className="text-white font-medium">{threat.type}</div>
        <div className="text-gray-400 text-sm">{threat.description}</div>
      </td>
      <td className="px-4 py-3">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(threat.severity)}`}>
          {threat.severity}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="text-white">{threat.ipAddress}</div>
        <div className="text-gray-400 text-sm">{threat.location?.country}</div>
      </td>
      <td className="px-4 py-3 text-gray-300">
        {new Date(threat.createdAt).toLocaleString()}
      </td>
      <td className="px-4 py-3">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(threat.status)}`}>
          {threat.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center space-x-2">
          {threat.status === 'OPEN' && (
            <button
              onClick={() => onAction(threat.id, 'INVESTIGATING')}
              className="px-2 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-xs transition-colors"
            >
              Investigate
            </button>
          )}
          <button
            onClick={() => onAction(threat.id, 'RESOLVED')}
            className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors"
          >
            Resolve
          </button>
        </div>
      </td>
    </tr>
  );
}

// Access Control Component
function AccessControl({ blockedIPs, blockIP }) {
  const [newIP, setNewIP] = useState('');

  const handleBlockIP = (e) => {
    e.preventDefault();
    if (newIP) {
      blockIP(newIP);
      setNewIP('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block IP Form */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Block IP Address</h3>
          <form onSubmit={handleBlockIP} className="space-y-3">
            <input
              type="text"
              placeholder="Enter IP address to block"
              value={newIP}
              onChange={(e) => setNewIP(e.target.value)}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              Block IP
            </button>
          </form>
        </div>

        {/* Blocked IPs List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Blocked IP Addresses</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {blockedIPs.map((ip, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-white font-mono">{ip}</span>
                <button className="text-red-400 hover:text-red-300 transition-colors">
                  <FiXCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Real-time Monitor Component
function RealTimeMonitor() {
  return (
    <div className="space-y-6">
      <div className="text-center text-gray-400">
        <FiActivity className="w-16 h-16 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Real-time Security Monitor</h3>
        <p>Live security monitoring dashboard will be implemented here</p>
      </div>
    </div>
  );
}

// Security Settings Component
function SecuritySettings({ securitySettings }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Authentication Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Require MFA</span>
              <button className="text-blue-400">
                {securitySettings.requireMFA ? <FiToggleRight /> : <FiToggleLeft />}
              </button>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Max Login Attempts</span>
              <span className="text-white">{securitySettings.maxLoginAttempts || 5}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Session Timeout</span>
              <span className="text-white">{securitySettings.sessionTimeout || 3600}s</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Security Policies</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Password Complexity</span>
              <span className="text-green-400">Enabled</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">IP Whitelisting</span>
              <span className="text-red-400">Disabled</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <span className="text-gray-300">Rate Limiting</span>
              <span className="text-green-400">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}