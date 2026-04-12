import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

// Connect to the backend Socket.io server
const socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000');

interface RealTimeActivityProps {
  // You can add props here if needed
}

const RealTimeActivity: React.FC<RealTimeActivityProps> = () => {
  const [activities, setActivities] = useState<string[]>([]);

  useEffect(() => {
    // Handler for receiving a new activity
    const handleNewActivity = (data: string) => {
      setActivities(prevActivities => [data, ...prevActivities].slice(0, 10)); // Keep last 10 activities
    };

    // Listen for 'dashboard_update' events from the server
    socket.on('dashboard_update', handleNewActivity);

    // Clean up the socket connection when the component unmounts
    return () => {
      socket.off('dashboard_update', handleNewActivity);
    };
  }, []);

  return (
    <div className="p-4 border rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold mb-2">Real-Time Activity Feed</h3>
      <ul className="list-disc list-inside space-y-1">
        {activities.length > 0 ? activities.map((activity, index) => (
          <li key={index} className="text-sm">{activity}</li>
        )) : (
          <li className="text-sm text-gray-500">Waiting for new activity...</li>
        )}
      </ul>
    </div>
  );
};

export default RealTimeActivity;