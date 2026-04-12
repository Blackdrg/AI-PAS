import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const config = {
  companyName: 'SmartBiz AI',
  apiUrl: 'http://localhost:5000',
  colors: {
    primary: '#3B82F6',
    secondary: '#10B981',
    accent: '#F59E0B',
    danger: '#EF4444',
    dark: '#1F2937',
    white: '#FFFFFF',
    gray: '#6B7280'
  }
};

export default function MobileDashboard() {
  const [metrics, setMetrics] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
    fetchDashboardData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    } catch (error) {
      console.error('Load user error:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${config.apiUrl}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  const MetricCard = ({ title, value, icon, color }) => (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <Text style={styles.metricIcon}>{icon}</Text>
      <View style={styles.metricContent}>
        <Text style={styles.metricTitle}>{title}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
    </View>
  );

  const QuickAction = ({ title, icon, onPress, color }) => (
    <TouchableOpacity 
      style={[styles.actionButton, { backgroundColor: color }]} 
      onPress={onPress}
    >
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionTitle}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: config.colors.primary }]}>
        <Text style={styles.headerTitle}>{config.companyName}</Text>
        <Text style={styles.headerSubtitle}>Mobile Dashboard</Text>
        {user && <Text style={styles.welcomeText}>Welcome, {user.name}</Text>}
      </View>

      {/* Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Key Metrics</Text>
        <MetricCard
          title="Total Leads"
          value={metrics.totalLeads || 0}
          icon="👥"
          color={config.colors.primary}
        />
        <MetricCard
          title="Conversion Rate"
          value={`${metrics.conversionRate || 0}%`}
          icon="📈"
          color={config.colors.secondary}
        />
        <MetricCard
          title="AI Score"
          value={metrics.avgLeadScore || 0}
          icon="🤖"
          color={config.colors.accent}
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <QuickAction
            title="Add Lead"
            icon="👤"
            color={config.colors.secondary}
            onPress={() => Alert.alert('Add Lead', 'Lead form would open here')}
          />
          <QuickAction
            title="View Reports"
            icon="📊"
            color={config.colors.accent}
            onPress={() => Alert.alert('Reports', 'Reports screen would open here')}
          />
          <QuickAction
            title="AI Chat"
            icon="💬"
            color={config.colors.primary}
            onPress={() => Alert.alert('AI Chat', 'Chat interface would open here')}
          />
          <QuickAction
            title="Settings"
            icon="⚙️"
            color={config.colors.gray}
            onPress={() => Alert.alert('Settings', 'Settings screen would open here')}
          />
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Recent Activity</Text>
        <View style={styles.activityItem}>
          <Text style={styles.activityText}>New lead scored 85/100</Text>
          <Text style={styles.activityTime}>2 min ago</Text>
        </View>
        <View style={styles.activityItem}>
          <Text style={styles.activityText}>Daily report generated</Text>
          <Text style={styles.activityTime}>1 hour ago</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  header: {
    padding: 20,
    paddingTop: 50
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white'
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4
  },
  welcomeText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8
  },
  section: {
    padding: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1F2937'
  },
  metricCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  metricIcon: {
    fontSize: 24,
    marginRight: 12
  },
  metricContent: {
    flex: 1
  },
  metricTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937'
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  actionButton: {
    width: '48%',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8
  },
  actionTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12
  },
  activityItem: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937'
  },
  activityTime: {
    fontSize: 12,
    color: '#6B7280'
  }
});