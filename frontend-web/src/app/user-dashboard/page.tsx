'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaBell, FaUserCircle, FaChartLine, FaRocket, FaHistory, FaCog, FaDownload, FaMoon, FaSun, FaMicrophone } from 'react-icons/fa';

export default function UserDashboard() {
  const [user] = useState({ name: 'John Doe', email: 'john@example.com' });
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [notifications] = useState(5);
  const [stats] = useState({ leads: 45, conversions: 12, revenue: 15420, growth: 23.5 });

  const quickActions = [
    { icon: '➕', label: 'Add Lead' },
    { icon: '📊', label: 'Reports' },
    { icon: '💬', label: 'Messages' },
    { icon: '⚙️', label: 'Settings' },
  ];

  const recentActivity = [
    { icon: '✅', text: 'Lead converted to customer', time: '2 hours ago' },
    { icon: '📞', text: 'Call scheduled with prospect', time: '5 hours ago' },
    { icon: '📧', text: 'Email campaign sent', time: '1 day ago' },
    { icon: '📈', text: 'Monthly report generated', time: '2 days ago' },
  ];

  const achievements = [
    { icon: '🏆', label: 'Top Performer', progress: 85 },
    { icon: '🎯', label: 'Goal Crusher', progress: 70 },
    { icon: '⚡', label: 'Speed Demon', progress: 95 },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-[#0F172A]' : 'bg-gray-50'} transition-colors duration-300`}>
      <header className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border-b sticky top-0 z-50 backdrop-blur-md bg-opacity-95`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} flex items-center gap-2`}>
                <span className="text-3xl">👋</span>
                Welcome, {user.name}!
              </h1>
              <p className={`text-sm ${darkMode ? 'text-[#94A3B8]' : 'text-gray-600'} mt-1`}>Here's what's happening today</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <FaSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-[#94A3B8]' : 'text-gray-400'}`} size={14} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 pr-4 py-2 ${darkMode ? 'bg-[#0F172A] border-[#334155] text-[#F1F5F9]' : 'bg-gray-100 border-gray-300 text-gray-900'} border rounded-lg text-sm focus:outline-none focus:border-[#3B82F6] w-64`}
                />
              </div>

              <motion.button onClick={() => setDarkMode(!darkMode)} className={`p-2 ${darkMode ? 'bg-[#0F172A] border-[#334155]' : 'bg-gray-100 border-gray-300'} border rounded-lg`} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                {darkMode ? <FaSun className="text-yellow-400" size={18} /> : <FaMoon className="text-gray-600" size={18} />}
              </motion.button>

              <motion.button className={`relative p-2 ${darkMode ? 'bg-[#0F172A] border-[#334155]' : 'bg-gray-100 border-gray-300'} border rounded-lg`} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <FaBell className={darkMode ? 'text-[#94A3B8]' : 'text-gray-600'} size={18} />
                {notifications > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#EF4444] rounded-full flex items-center justify-center text-xs text-white font-bold">{notifications}</span>}
              </motion.button>

              <motion.button className={`flex items-center gap-2 p-2 ${darkMode ? 'bg-[#0F172A] border-[#334155]' : 'bg-gray-100 border-gray-300'} border rounded-lg`} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <FaUserCircle className={darkMode ? 'text-[#94A3B8]' : 'text-gray-600'} size={24} />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Leads', value: stats.leads, icon: '👥', change: '+12%' },
            { label: 'Conversions', value: stats.conversions, icon: '✅', change: '+8%' },
            { label: 'Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: '💰', change: '+23%' },
            { label: 'Growth', value: `${stats.growth}%`, icon: '📈', change: '+5%' },
          ].map((stat, idx) => (
            <motion.div key={idx} className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} whileHover={{ y: -5, scale: 1.02 }}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-[#94A3B8]' : 'text-gray-600'} mb-1`}>{stat.label}</p>
                  <h3 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stat.value}</h3>
                </div>
                <motion.div className="text-4xl" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>{stat.icon}</motion.div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#10B981] text-sm font-semibold">{stat.change}</span>
                <span className={`text-xs ${darkMode ? 'text-[#94A3B8]' : 'text-gray-500'}`}>vs last month</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <motion.div className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4 flex items-center gap-2`}><FaRocket className="text-[#3B82F6]" />Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, idx) => (
                  <motion.button key={idx} className={`${darkMode ? 'bg-[#0F172A] hover:bg-[#334155]' : 'bg-gray-50 hover:bg-gray-100'} p-4 rounded-xl text-center`} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                    <div className="text-3xl mb-2">{action.icon}</div>
                    <p className={`text-sm font-medium ${darkMode ? 'text-[#F1F5F9]' : 'text-gray-900'}`}>{action.label}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            <motion.div className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>🏆 Achievements</h2>
              <div className="space-y-4">
                {achievements.map((achievement, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-center mb-2">
                      <span className={`text-sm font-medium ${darkMode ? 'text-[#F1F5F9]' : 'text-gray-900'} flex items-center gap-2`}><span className="text-xl">{achievement.icon}</span>{achievement.label}</span>
                      <span className="text-sm font-bold text-[#3B82F6]">{achievement.progress}%</span>
                    </div>
                    <div className={`w-full h-2 ${darkMode ? 'bg-[#0F172A]' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                      <motion.div className="h-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6]" initial={{ width: 0 }} animate={{ width: `${achievement.progress}%` }} transition={{ duration: 1, delay: idx * 0.2 }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-2">
            <motion.div className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4 flex items-center gap-2`}><FaHistory className="text-[#3B82F6]" />Recent Activity</h2>
              <div className="space-y-4">
                {recentActivity.map((activity, idx) => (
                  <motion.div key={idx} className={`flex items-start gap-4 p-4 ${darkMode ? 'bg-[#0F172A] hover:bg-[#334155]' : 'bg-gray-50 hover:bg-gray-100'} rounded-xl cursor-pointer`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }} whileHover={{ x: 5 }}>
                    <div className="text-2xl">{activity.icon}</div>
                    <div className="flex-1">
                      <p className={`font-medium ${darkMode ? 'text-[#F1F5F9]' : 'text-gray-900'}`}>{activity.text}</p>
                      <p className={`text-sm ${darkMode ? 'text-[#94A3B8]' : 'text-gray-500'} mt-1`}>{activity.time}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-[#334155]">
                <h3 className={`text-md font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>📊 Performance Overview</h3>
                <div className="h-48 flex items-end justify-between gap-2">
                  {[65, 78, 45, 89, 72, 95, 68].map((height, idx) => (
                    <motion.div key={idx} className="flex-1 bg-gradient-to-t from-[#3B82F6] to-[#8B5CF6] rounded-t-lg cursor-pointer hover:opacity-80" initial={{ height: 0 }} animate={{ height: `${height}%` }} transition={{ duration: 0.5, delay: idx * 0.1 }} whileHover={{ scale: 1.05 }} />
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
                    <span key={idx} className={`text-xs ${darkMode ? 'text-[#94A3B8]' : 'text-gray-500'}`}>{day}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <motion.div className={`${darkMode ? 'bg-gradient-to-br from-[#1E293B] to-[#0F172A] border-[#334155]' : 'bg-gradient-to-br from-white to-gray-50 border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>🤖 AI Suggestions</h2>
            <div className="space-y-3">
              {['💡 Follow up with 3 high-priority leads today', '📧 Send weekly newsletter to engaged contacts', '🎯 Focus on leads from tech industry (highest conversion)'].map((suggestion, idx) => (
                <motion.div key={idx} className={`p-3 ${darkMode ? 'bg-[#0F172A]' : 'bg-white'} rounded-lg border ${darkMode ? 'border-[#334155]' : 'border-gray-200'}`} whileHover={{ x: 5, scale: 1.02 }}>
                  <p className={`text-sm ${darkMode ? 'text-[#F1F5F9]' : 'text-gray-900'}`}>{suggestion}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div className={`${darkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'} border rounded-2xl p-6 shadow-lg`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4 flex items-center gap-2`}><FaCog className="text-[#3B82F6]" />Quick Tools</h2>
            <div className="grid grid-cols-2 gap-3">
              {[{ icon: <FaDownload />, label: 'Download Data' }, { icon: <FaMicrophone />, label: 'Voice Commands' }, { icon: <FaChartLine />, label: 'Analytics' }, { icon: <FaCog />, label: 'Preferences' }].map((tool, idx) => (
                <motion.button key={idx} className={`flex items-center gap-3 p-3 ${darkMode ? 'bg-[#0F172A] hover:bg-[#334155]' : 'bg-gray-50 hover:bg-gray-100'} rounded-xl`} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                  <div className="text-[#3B82F6] text-xl">{tool.icon}</div>
                  <span className={`text-sm font-medium ${darkMode ? 'text-[#F1F5F9]' : 'text-gray-900'}`}>{tool.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </main>

      <motion.button className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] rounded-full shadow-2xl flex items-center justify-center z-50" whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }} animate={{ boxShadow: ['0 8px 24px rgba(59, 130, 246, 0.4)', '0 8px 32px rgba(59, 130, 246, 0.6)', '0 8px 24px rgba(59, 130, 246, 0.4)'] }} transition={{ duration: 2, repeat: Infinity }}>
        <span className="text-3xl">🤖</span>
      </motion.button>
    </div>
  );
}
