import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface AIInsightsProps {
  className?: string;
}

interface Insight {
  id: string;
  type: 'opportunity' | 'warning' | 'success';
  message: string;
  timestamp: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const AIInsights: React.FC<AIInsightsProps> = ({ className = '' }) => {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      // Fetch insights from the backend
      const response = await axios.get(`${API_URL}/api/insights`, {
        // Assuming you store the token in localStorage or handle it via cookies/interceptors
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setInsights(response.data);
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 ${className}`}>
        <div className="flex items-center space-x-2 mb-4">
          <div className="h-5 w-5 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
          <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="space-y-3">
          <div className="h-16 bg-gray-100 dark:bg-gray-700 rounded animate-pulse"></div>
          <div className="h-16 bg-gray-100 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">✨</span> AI Insights
        </h2>
        <button 
          onClick={fetchInsights}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        {insights.map((insight) => (
          <div 
            key={insight.id} 
            className={`p-4 rounded-lg border-l-4 ${
              insight.type === 'opportunity' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500' :
              insight.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-500' :
              'bg-green-50 dark:bg-green-900/20 border-green-500'
            }`}
          >
            <div className="flex justify-between items-start">
              <p className={`text-sm font-medium ${
                insight.type === 'opportunity' ? 'text-blue-900 dark:text-blue-100' :
                insight.type === 'warning' ? 'text-amber-900 dark:text-amber-100' :
                'text-green-900 dark:text-green-100'
              }`}>
                {insight.message}
              </p>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {new Date(insight.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AIInsights;