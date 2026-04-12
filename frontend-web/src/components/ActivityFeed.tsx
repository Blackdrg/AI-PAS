'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user: string;
}

interface ActivityFeedProps {
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

export default function ActivityFeed({ dateRange }: ActivityFeedProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/dashboard/activities', {
          headers: { Authorization: `Bearer ${token}` },
          params: dateRange
        });
        setActivities(response.data);
      } catch (error) {
        console.error('Error fetching activities:', error);
        // Fallback data
        setActivities([
          {
            id: '1',
            type: 'conversation',
            description: 'New conversation started with lead John Doe',
            timestamp: '2024-01-15T10:30:00Z',
            user: 'AI Assistant'
          },
          {
            id: '2',
            type: 'lead',
            description: 'Lead converted: Sarah Smith',
            timestamp: '2024-01-15T09:15:00Z',
            user: 'System'
          },
          {
            id: '3',
            type: 'automation',
            description: 'Email automation triggered for 5 leads',
            timestamp: '2024-01-15T08:45:00Z',
            user: 'Marketing Bot'
          },
          {
            id: '4',
            type: 'system',
            description: 'Database backup completed successfully',
            timestamp: '2024-01-15T02:00:00Z',
            user: 'System'
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [dateRange]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'conversation': return '💬';
      case 'lead': return '👥';
      case 'automation': return '⚙️';
      case 'system': return '🔧';
      default: return '📝';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start space-x-3 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-1"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <span className="text-sm">{getActivityIcon(activity.type)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 dark:text-white">{activity.description}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {activity.user} • {formatTimestamp(activity.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
