import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import KPICard from '../components/KPICard';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [kpis, setKpis] = useState({
    conversations: { value: 0, change: 0 },
    leads: { value: 0, change: 0 },
    automationSuccess: { value: 0, change: 0 },
  });
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [{ data: [] }],
  });
  const [activities, setActivities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/dashboard/kpis', {
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setKpis(data.kpis);
        setChartData(data.chartData);
        setActivities(data.activities);
      } else {
        Alert.alert('Error', 'Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Alert.alert('Error', 'Network error');
    }
  };

  const getToken = async () => {
    // This should be implemented to get the token from AsyncStorage
    // For now, return a placeholder
    return 'mock_token';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome, {user?.name || 'User'}</Text>
        <Text style={styles.logout} onPress={handleLogout}>Logout</Text>
      </View>

      <View style={styles.kpiContainer}>
        <KPICard
          title="Conversations"
          value={kpis.conversations.value.toString()}
          change={kpis.conversations.change}
          icon="💬"
        />
        <KPICard
          title="Leads"
          value={kpis.leads.value.toString()}
          change={kpis.leads.change}
          icon="🎯"
        />
        <KPICard
          title="Automation Success"
          value={`${kpis.automationSuccess.value}%`}
          change={kpis.automationSuccess.change}
          icon="🤖"
        />
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.sectionTitle}>Performance Chart</Text>
        <LineChart
          data={chartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: '#007bff',
            },
          }}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.activityContainer}>
        <Text style={styles.sectionTitle}>Recent Activities</Text>
        {activities.map((activity, index) => (
          <View key={index} style={styles.activityItem}>
            <Text style={styles.activityText}>{activity.description}</Text>
            <Text style={styles.activityTime}>{activity.timestamp}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  welcome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  logout: {
    color: '#dc3545',
    fontSize: 16,
  },
  kpiContainer: {
    flexDirection: 'row',
    padding: 10,
  },
  chartContainer: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  chart: {
    borderRadius: 8,
  },
  activityContainer: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 8,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#666',
  },
});
