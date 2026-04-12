import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Request permissions for notifications
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'You need to enable notifications to receive updates.');
      }
    };

    requestPermissions();

    // Set up notification listener
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    // Poll for notifications every 30 seconds
    const pollInterval = setInterval(fetchNotifications, 30000);

    return () => {
      subscription.remove();
      clearInterval(pollInterval);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/notifications/user-notifications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const sendTestNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'AI Automation Alert',
        body: 'This is a test notification from your AI automation system.',
        data: { data: 'goes here' },
      },
      trigger: null, // Send immediately
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI-Powered Automation Solutions</Text>
      <Text style={styles.subtitle}>Mobile App</Text>
      <Text style={styles.notifications}>Unread Notifications: {notifications.filter(n => !n.read).length}</Text>
      <Text onPress={sendTestNotification} style={styles.testButton}>
        Send Test Notification
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 20,
  },
  testButton: {
    fontSize: 16,
    color: 'blue',
    textDecorationLine: 'underline',
  },
});
