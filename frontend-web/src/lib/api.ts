/**
 * API Client for AI Revenue Engine
 * Centralized axios instance with interceptors
 */

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000';

class ApiClient {
  private client: any;
  private socket: any = null;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor (add auth token)
    this.client.interceptors.request.use(
      (config: any) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor (handle errors)
    this.client.interceptors.response.use(
      (response) => response,
      (error: any) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // ==================== AUTH ====================
  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async register(userData: any) {
    const response = await this.client.post('/auth/register', userData);
    return response.data;
  }

  async verifyOTP(otp: string) {
    const response = await this.client.post('/auth/verify-otp', { otp });
    return response.data;
  }

  async getProfile() {
    const response = await this.client.get('/auth/profile');
    return response.data;
  }

  // ==================== DASHBOARD ====================
  async getDashboardStats() {
    const response = await this.client.get('/dashboard/stats');
    return response.data;
  }

  // Deprecated old method - keep for compatibility
  async getKPIs() {
    const response = await this.client.get('/dashboard/kpis');
    return response.data;
  }

  // ==================== LEADS ====================
  async getLeads(params?: any) {
    const response = await this.client.get('/leads', { params });
    return response.data;
  }

  async getLead(id: string) {
    const response = await this.client.get(`/leads/${id}`);
    return response.data;
  }

  async createLead(data: any) {
    const response = await this.client.post('/leads', data);
    return response.data;
  }

  async updateLead(id: string, data: any) {
    const response = await this.client.put(`/leads/${id}`, data);
    return response.data;
  }

  async deleteLead(id: string) {
    const response = await this.client.delete(`/leads/${id}`);
    return response.data;
  }

  // ==================== SCORING ====================
  async scoreLead(id: string) {
    const response = await this.client.post(`/scoring/score/${id}`);
    return response.data;
  }

  async getHotLeads(limit = 10) {
    const response = await this.client.get(`/scoring/leaderboard?limit=${limit}`);
    return response.data;
  }

  async getScoringAnalytics() {
    const response = await this.client.get('/scoring/analytics');
    return response.data;
  }

  // ==================== AUTOMATION ====================
  async getAutomationTemplates() {
    const response = await this.client.get('/automation/templates');
    return response.data;
  }

  async triggerAutomation(leadId: string, templateId?: string) {
    const response = await this.client.post(`/automation/trigger/${leadId}`, { templateId });
    return response.data;
  }

  async simulateAutomation(leadId: string) {
    const response = await this.client.post(`/automation/simulate/${leadId}`);
    return response.data;
  }

  async getAutomationStatus() {
    const response = await this.client.get('/automation/status');
    return response.data;
  }

  // ==================== DEMO ====================
  async loadDemoData() {
    const response = await this.client.get('/demo/load');
    return response.data;
  }

  async simulateLead(data?: any) {
    const response = await this.client.post('/demo/simulate-lead', data);
    return response.data;
  }

  async getDemoStats() {
    const response = await this.client.get('/demo/stats');
    return response.data;
  }

  // ==================== WEBSOCKET ====================
  connectSocket(userId: string) {
    if (typeof window === 'undefined') return;

    const { io } = require('socket.io-client');
    this.socket = io(WS_URL, {
      auth: { token: localStorage.getItem('token') },
      query: { userId },
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('new_lead', (data: any) => {
      console.log('New lead received:', data);
      // Dispatch custom event for components to listen
      window.dispatchEvent(new CustomEvent('new_lead', { detail: data }));
    });

    this.socket.on('lead_updated', (data: any) => {
      window.dispatchEvent(new CustomEvent('lead_updated', { detail: data }));
    });

    this.socket.on('notification', (data: any) => {
      console.log('Notification:', data);
    });

    return this.socket;
  }

  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    return this.socket;
  }
}

// Singleton instance
export const api = new ApiClient();
export default api;
