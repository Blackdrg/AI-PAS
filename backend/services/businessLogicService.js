const aiService = require('./aiService');
const notificationService = require('./notificationService');
const Lead = require('../models/Lead');
const User = require('../models/User');

class BusinessLogicService {
  constructor() {
    this.workflows = {
      leadProcessing: this.setupLeadWorkflow(),
      reporting: this.setupReportingWorkflow(),
      alerts: this.setupAlertWorkflow()
    };
  }

  setupLeadWorkflow() {
    return {
      autoAssign: process.env.AUTO_ASSIGN_LEADS === 'true',
      scoreThreshold: parseInt(process.env.LEAD_SCORE_THRESHOLD) || 70,
      followUpDays: [1, 3, 7, 14],
      
      async processNewLead(lead) {
        try {
          // AI scoring
          const scoredLeads = await aiService.scoreLeads([lead]);
          const scoredLead = scoredLeads[0];
          
          // Auto-assignment logic
          if (this.autoAssign && scoredLead.score >= this.scoreThreshold) {
            const assignedUser = await this.assignLeadToUser(scoredLead);
            scoredLead.assignedTo = assignedUser._id;
            
            // Send notification to assigned user
            await notificationService.sendEmail(
              assignedUser.email,
              'New High-Priority Lead Assigned',
              `<h3>New Lead: ${scoredLead.name}</h3>
               <p>Score: ${scoredLead.score}/100</p>
               <p>Company: ${scoredLead.company}</p>
               <p>Reason: ${scoredLead.aiReason}</p>`
            );
          }
          
          // Schedule follow-ups
          await this.scheduleFollowUps(scoredLead);
          
          return scoredLead;
        } catch (error) {
          console.error('Lead processing error:', error);
          return lead;
        }
      },

      async assignLeadToUser(lead) {
        // Find user with least active leads
        const users = await User.find({ role: { $in: ['user', 'manager'] }, status: 'active' });
        const leadCounts = await Promise.all(
          users.map(async (user) => ({
            user,
            count: await Lead.countDocuments({ assignedTo: user._id, status: 'active' })
          }))
        );
        
        leadCounts.sort((a, b) => a.count - b.count);
        return leadCounts[0]?.user || users[0];
      },

      async scheduleFollowUps(lead) {
        // In a real implementation, this would use a job queue
        console.log(`Scheduled follow-ups for lead ${lead._id} on days: ${this.followUpDays.join(', ')}`);
        return true;
      }
    };
  }

  setupReportingWorkflow() {
    return {
      autoGenerate: process.env.AUTO_GENERATE_REPORTS === 'true',
      frequency: process.env.REPORT_FREQUENCY || 'daily',
      recipients: ['admin', 'manager'],
      
      async generateScheduledReports() {
        if (!this.autoGenerate) return;
        
        try {
          const metrics = await this.calculateMetrics();
          const report = await aiService.generateReport(metrics, this.frequency);
          
          // Get recipient emails
          const recipients = await User.find({ 
            role: { $in: this.recipients },
            status: 'active'
          }).select('email');
          
          const emails = recipients.map(u => u.email);
          
          // Send report
          await notificationService.sendReportEmail(emails, report);
          
          console.log(`${this.frequency} report sent to ${emails.length} recipients`);
          return report;
        } catch (error) {
          console.error('Report generation error:', error);
        }
      },

      async calculateMetrics() {
        const now = new Date();
        const dayAgo = new Date(now - 24 * 60 * 60 * 1000);
        
        const [totalLeads, newLeads, convertedLeads, avgResponseTime] = await Promise.all([
          Lead.countDocuments(),
          Lead.countDocuments({ createdAt: { $gte: dayAgo } }),
          Lead.countDocuments({ status: 'converted', updatedAt: { $gte: dayAgo } }),
          Lead.aggregate([
            { $match: { responseTime: { $exists: true } } },
            { $group: { _id: null, avg: { $avg: '$responseTime' } } }
          ])
        ]);

        return {
          totalLeads,
          newLeads,
          convertedLeads,
          conversionRate: totalLeads > 0 ? (convertedLeads / totalLeads * 100).toFixed(2) : 0,
          avgResponseTime: avgResponseTime[0]?.avg || 0,
          avgLeadScore: 75, // Placeholder
          revenue: 50000 // Placeholder
        };
      }
    };
  }

  setupAlertWorkflow() {
    return {
      realTime: true,
      channels: ['email', 'sms', 'dashboard'],
      priorities: ['low', 'medium', 'high', 'critical'],
      
      async processAlert(alert) {
        try {
          // Determine notification channels based on priority
          let channels = ['dashboard'];
          
          if (alert.priority === 'high' || alert.priority === 'critical') {
            channels.push('email');
          }
          
          if (alert.priority === 'critical') {
            channels.push('sms');
          }
          
          // Get admin users for critical alerts
          if (alert.priority === 'critical') {
            const admins = await User.find({ role: 'admin', status: 'active' });
            
            for (const admin of admins) {
              await notificationService.sendAlert({
                ...alert,
                email: admin.email,
                phone: admin.phone
              }, channels);
            }
          }
          
          // Emit real-time alert
          if (this.realTime) {
            // This would be handled by Socket.io in the main server
            console.log(`Real-time alert: ${alert.title} - ${alert.priority}`);
          }
          
          return { success: true, channels };
        } catch (error) {
          console.error('Alert processing error:', error);
          return { success: false, error: error.message };
        }
      },

      async createSystemAlert(type, data) {
        const alertTypes = {
          anomaly: {
            title: 'Anomaly Detected',
            priority: 'high',
            message: `Unusual activity detected: ${data.description}`
          },
          performance: {
            title: 'Performance Issue',
            priority: 'medium',
            message: `System performance degraded: ${data.metric}`
          },
          security: {
            title: 'Security Alert',
            priority: 'critical',
            message: `Security incident: ${data.incident}`
          },
          lead: {
            title: 'High-Value Lead',
            priority: 'medium',
            message: `New high-score lead: ${data.leadName} (${data.score}/100)`
          }
        };

        const alertTemplate = alertTypes[type];
        if (!alertTemplate) return;

        const alert = {
          ...alertTemplate,
          timestamp: new Date(),
          data
        };

        return await this.processAlert(alert);
      }
    };
  }

  // Main workflow orchestrator
  async executeWorkflow(type, data) {
    switch (type) {
      case 'newLead':
        return await this.workflows.leadProcessing.processNewLead(data);
      
      case 'dailyReport':
        return await this.workflows.reporting.generateScheduledReports();
      
      case 'alert':
        return await this.workflows.alerts.processAlert(data);
      
      case 'systemAlert':
        return await this.workflows.alerts.createSystemAlert(data.type, data);
      
      default:
        console.warn(`Unknown workflow type: ${type}`);
        return null;
    }
  }

  // Metrics calculation for dashboards
  async getDashboardMetrics(userId, role) {
    try {
      const baseMetrics = await this.workflows.reporting.calculateMetrics();
      
      // Role-based metric filtering
      if (role === 'user') {
        const userLeads = await Lead.countDocuments({ assignedTo: userId });
        return { ...baseMetrics, userLeads, scope: 'personal' };
      }
      
      return { ...baseMetrics, scope: 'global' };
    } catch (error) {
      console.error('Metrics calculation error:', error);
      return { error: 'Unable to calculate metrics' };
    }
  }

  // Automation rules engine
  async evaluateAutomationRules(event, data) {
    const rules = [
      {
        name: 'High Score Lead Alert',
        condition: (event, data) => event === 'leadScored' && data.score > 90,
        action: async (data) => {
          await this.workflows.alerts.createSystemAlert('lead', {
            leadName: data.name,
            score: data.score
          });
        }
      },
      {
        name: 'Multiple Failed Logins',
        condition: (event, data) => event === 'loginFailed' && data.attempts > 3,
        action: async (data) => {
          await this.workflows.alerts.createSystemAlert('security', {
            incident: `Multiple failed login attempts from ${data.ip}`
          });
        }
      }
    ];

    for (const rule of rules) {
      if (rule.condition(event, data)) {
        await rule.action(data);
      }
    }
  }
}

module.exports = new BusinessLogicService();