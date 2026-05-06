/**
 * Real Estate Automation Service
 * Handles WhatsApp/email automation sequences for real estate leads
 */

const cron = require('node-cron');
const { v4: uuidv4 } = require('uuid');
const logger = require('../config/logger');

class RealEstateAutomation {
  constructor(leadModel, notificationService) {
    this.Lead = leadModel;
    this.notificationService = notificationService;
    this.templates = this.loadTemplates();
    this.isRunning = false;
    
    // Start automation scheduler
    this.startScheduler();
  }

  /**
   * Load automation templates from config/database
   */
  loadTemplates() {
    return {
      // Template 1: Auto-response (immediate)
      new_lead_welcome: {
        id: 'new_lead_welcome',
        trigger: 'lead_created',
        delay: 0, // immediate
        channel: 'whatsapp',
        template: `Hi {name}! Thanks for your inquiry about {propertyType} in {location}.

I'm {agentName}, your real estate consultant. I can help you find the perfect property.

Are you looking to buy or rent? And what's your budget range?`,
        variables: ['name', 'propertyType', 'location', 'agentName']
      },

      // Template 2: Property details (after qualification)
      property_options: {
        id: 'property_options',
        trigger: 'lead_qualified',
        delay: 0,
        channel: 'whatsapp',
        template: `Great! Based on what you're looking for, I have these options for you:

1. {prop1_name} - {prop1_price} - {prop1_bhk}BHK - {prop1_area}sft - {prop1_loc}
2. {prop2_name} - {prop2_price} - {prop2_bhk}BHK - {prop2_area}sft - {prop2_loc}
3. {prop3_name} - {prop3_price} - {prop3_bhk}BHK - {prop3_area}sft - {prop3_loc}

Which one interests you? I can schedule a site visit today/tomorrow.`,
        variables: ['prop1_name', 'prop1_price', 'prop1_bhk', 'prop1_area', 'prop1_loc',
                    'prop2_name', 'prop2_price', 'prop2_bhk', 'prop2_area', 'prop2_loc',
                    'prop3_name', 'prop3_price', 'prop3_bhk', 'prop3_area', 'prop3_loc',
                    'agentName']
      },

      // Template 3: Site visit confirmation
      visit_confirmation: {
        id: 'visit_confirmation',
        trigger: 'site_visit_scheduled',
        delay: 0,
        channel: 'whatsapp',
        template: `✅ Site visit confirmed!

📅 Date: {visitDate}
🕐 Time: {visitTime}
📍 Property: {propertyName}
📍 Address: {propertyAddress}

I'll meet you there. My number: {agentPhone}.

Please bring: ID proof + 1 copy. See you! 🏠`,
        variables: ['visitDate', 'visitTime', 'propertyName', 'propertyAddress', 'agentPhone']
      },

      // Template 4: Reminder 1 hour before
      visit_reminder: {
        id: 'visit_reminder',
        trigger: 'site_visit_scheduled',
        delay: '1h_before',
        channel: 'whatsapp',
        template: `🔔 Reminder: Site visit in 1 hour!

📍 {propertyName}
🕐 {visitTime}
📍 {propertyAddress}

Running late? Let me know. Otherwise, see you soon! 👋`,
        variables: ['propertyName', 'visitTime', 'propertyAddress']
      },

      // Template 5: Post-visit follow-up (24h)
      post_visit_day1: {
        id: 'post_visit_day1',
        trigger: 'site_view_completed',
        delay: '24h',
        channel: 'whatsapp',
        template: `Hi {name}, hope you liked the {propertyName}!

Quick question: 1–10, how likely are you to book this property?

If any doubts, let's discuss. I can also show you alternatives.`,
        variables: ['name', 'propertyName']
      },

      // Template 6: Post-visit follow-up (Day 3)
      post_visit_day3: {
        id: 'post_visit_day3',
        trigger: 'site_view_completed',
        delay: '3d',
        channel: 'whatsapp',
        template: `Hi {name}, just checking in.

Did you have any questions about the {propertyName}? 

I can arrange a second visit if needed, or show you other options in your budget.`,
        variables: ['name', 'propertyName']
      },

      // Template 7: Dead lead re-activation (30 days)
      dead_lead_reactivation_30d: {
        id: 'dead_lead_reactivation_30d',
        trigger: 'lead_inactive',
        delay: '30d',
        channel: 'whatsapp',
        template: `Hi {name}, long time!

We've got some new properties in {location} that match your {budget} budget:

- {newProp1} - {newPrice1}
- {newProp2} - {newPrice2}

Interested in a quick tour? 🏠`,
        variables: ['name', 'location', 'budget', 'newProp1', 'newPrice1', 'newProp2', 'newPrice2']
      },

      // Template 8: Offer closing
      offer_closing: {
        id: 'offer_closing',
        trigger: 'lead_ready_to_buy',
        delay: 0,
        channel: 'whatsapp',
        template: `🎉 Congratulations, {name}!

Your offer for {propertyName} at {price} has been accepted!

Next steps:
1️⃣ Pay 10% advance
2️⃣ Sign agreement
3️⃣ Apply for home loan (if needed)

Let's complete the paperwork this week. When are you free?`,
        variables: ['name', 'propertyName', 'price']
      }
    };
  }

  /**
   * Start cron scheduler for automated follow-ups
   */
  startScheduler() {
    if (this.isRunning) return;
    
    // Every minute: check for leads needing follow-up
    cron.schedule('* * * * *', async () => {
      await this.processDueFollowUps();
    });

    // Every day at 9 AM: send daily digest
    cron.schedule('0 9 * * *', async () => {
      await this.sendDailyDigests();
    });

    // Every day at 6 PM: re-activate dead leads (30d, 60d)
    cron.schedule('0 18 * * *', async () => {
      await this.scheduleReactivationCampaigns();
    });

    this.isRunning = true;
    logger.info('🔁 Real Estate Automation Scheduler started');
  }

  /**
   * Process leads due for follow-up (runs every minute)
   */
  async processDueFollowUps() {
    try {
      const now = new Date();
      
      // Find leads where nextFollowUpDue <= now and automationLevel != 'manual'
      const leads = await this.Lead.find({
        nextFollowUpDue: { $lte: now },
        automationLevel: { $ne: 'manual' },
        status: { $nin: ['deal_closed', 'deal_lost'] }
      }).limit(50); // Process in batches

      for (const lead of leads) {
        await this.executeAutomationForLead(lead);
      }
    } catch (error) {
      logger.error('Automation processing error:', error);
    }
  }

  /**
   * Execute appropriate automation sequence for a lead
   */
  async executeAutomationForLead(lead) {
    const template = this.selectTemplate(lead);
    if (!template) {
      logger.warn(`No template for lead status: ${lead.status}`);
      return;
    }

    try {
      // Render template with lead data
      const message = this.renderTemplate(template.template, lead);
      
      // Send via WhatsApp
      await this.notificationService.sendWhatsApp({
        to: lead.phone,
        message: message
      });

      // Log activity
      lead.activityLog.push({
        action: `automation_sent_${template.id}`,
        by: 'AI',
        details: `Auto-message sent via ${template.channel}`
      });

      // Update lead metrics
      lead.whatsappMessageCount += 1;
      lead.lastWhatsAppAt = new Date();

      // Schedule next follow-up based on template
      lead.nextFollowUpDue = this.calculateNextFollowUp(lead, template);
      
      await lead.save();
      
      logger.info(`✅ Automation sent to ${lead.name}: ${template.id}`);
    } catch (error) {
      logger.error(`Failed to send automation to lead ${lead._id}:`, error);
    }
  }

  /**
   * Select appropriate template based on lead status and history
   */
  selectTemplate(lead) {
    const { status, followUpCount, lastWhatsAppAt, activityLog } = lead;

    switch (status) {
      case 'new':
        return this.templates.new_lead_welcome;
      
      case 'contacted':
        // If last message was sent >12h ago and no reply → follow-up
        if (followUpCount === 0 && this.hoursSince(lastWhatsAppAt) > 12) {
          return this.templates.new_lead_welcome; // gentle reminder
        }
        break;
      
      case 'qualified':
        // Send property options
        if (!this.hasSentTemplate(activityLog, 'property_options')) {
          return this.templates.property_options;
        }
        break;
      
      case 'site_view_scheduled':
        // Send confirmation + reminder
        if (!this.hasSentTemplate(activityLog, 'visit_confirmation')) {
          return this.templates.visit_confirmation;
        }
        if (!this.hasSentTemplate(activityLog, 'visit_reminder')) {
          return this.templates.visit_reminder;
        }
        break;
      
      case 'site_view_completed':
        // Day 1 and Day 3 follow-ups
        if (followUpCount === 0) return this.templates.post_visit_day1;
        if (followUpCount === 1) return this.templates.post_visit_day3;
        break;
      
      case 'dead_lead':
        // Reactivation campaigns
        if (this.daysSince(lastWhatsAppAt) >= 30) {
          return this.templates.dead_lead_reactivation_30d;
        }
        break;
      
      default:
        break;
    }
    return null;
  }

  /**
   * Render template with lead data
   */
  renderTemplate(template, lead) {
    let rendered = template;
    const vars = this.extractVariables(template);
    
    vars.forEach(variable => {
      const value = this.getLeadValue(lead, variable);
      rendered = rendered.replace(`{${variable}}`, value || '');
    });

    return rendered;
  }

  /**
   * Extract {variable} names from template
   */
  extractVariables(template) {
    const regex = /\{(\w+)\}/g;
    const matches = [];
    let match;
    while ((match = regex.exec(template)) !== null) {
      matches.push(match[1]);
    }
    return [...new Set(matches)];
  }

  /**
   * Get value from lead object (supports nested with dot notation)
   */
  getLeadValue(lead, variable) {
    const mapping = {
      name: lead.name || ' valued customer',
      agentName: 'AI Assistant', // Could fetch from user if needed
      propertyType: lead.propertyType || 'property',
      location: `${lead.location?.locality || lead.location?.city || 'your area'}`,
      budget: lead.budgetDisplay || `₹${lead.budget?.min || 0}–${lead.budget?.max || 0} Lakhs`,
      propertyName: lead.propertyName || 'this property',
      visitDate: lead.siteViewDate ? lead.siteViewDate.toLocaleDateString() : '',
      visitTime: lead.siteViewTime || '',
      propertyAddress: lead.propertyAddress || '',
      agentPhone: lead.agentPhone || '',
      newProp1: lead.recommendedProperties?.[0]?.name || '',
      newPrice1: lead.recommendedProperties?.[0]?.price || '',
      newProp2: lead.recommendedProperties?.[1]?.name || '',
      newPrice2: lead.recommendedProperties?.[1]?.price || '',
      prop1_name: lead.propertyOptions?.[0]?.name || '',
      prop1_price: lead.propertyOptions?.[0]?.budget || '',
      prop1_bhk: lead.propertyOptions?.[0]?.bhk || '',
      prop1_area: lead.propertyOptions?.[0]?.area || '',
      prop1_loc: lead.propertyOptions?.[0]?.locality || '',
    };

    return mapping[variable] || `{${variable}}`; 
  }

  /**
   * Calculate next follow-up time
   */
  calculateNextFollowUp(lead, template) {
    const now = new Date();
    let next = new Date();

    switch (template.id) {
      case 'new_lead_welcome':
        next.setHours(now.getHours() + 2); // 2h later if no reply
        break;
      case 'property_options':
        next.setDate(now.getDate() + 1); // tomorrow
        break;
      case 'visit_confirmation':
        // Already has date
        next = lead.siteViewDate ? new Date(lead.siteViewDate) : next;
        break;
      case 'visit_reminder':
        next = lead.siteViewDate ? new Date(lead.siteViewDate.getTime() - 3600000) : next; // 1h before
        break;
      case 'post_visit_day1':
        next.setDate(now.getDate() + 3); // day 3
        break;
      case 'dead_lead_reactivation_30d':
        next.setDate(now.getDate() + 30); // monthly
        break;
      default:
        next.setDate(now.getDate() + 7); // default weekly
    }

    return next;
  }

  /**
   * Check if template already sent to this lead
   */
  hasSentTemplate(activityLog, templateId) {
    return activityLog.some(log => 
      log.action === `automation_sent_${templateId}`
    );
  }

  hoursSince(date) {
    if (!date) return Infinity;
    return (new Date() - new Date(date)) / (1000 * 60 * 60);
  }

  daysSince(date) {
    if (!date) return Infinity;
    return Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
  }

  /**
   * Send daily digests to agents
   */
  async sendDailyDigests() {
    try {
      const users = await this.getUsersWithDailyDigestEnabled();
      
      for (const user of users) {
        const stats = await this.getTodayStats(user._id);
        if (stats.newLeads > 0 || stats.hotLeads > 0) {
          await this.notificationService.sendDailyDigest(user, stats);
        }
      }
    } catch (error) {
      logger.error('Daily digest error:', error);
    }
  }

  /**
   * Schedule re-activation campaigns for dead leads
   */
  async scheduleReactivationCampaigns() {
    try {
      const cutoffDate30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      const deadLeads = await this.Lead.find({
        status: 'dead_lead',
        lastWhatsAppAt: { $lte: cutoffDate30 },
        automationLevel: { $ne: 'manual' }
      });

      for (const lead of deadLeads) {
        lead.nextFollowUpDue = new Date(Date.now() + 24 * 60 * 60 * 1000); // tomorrow
        await lead.save();
      }

      logger.info(`📧 Scheduled reactivation for ${deadLeads.length} dead leads`);
    } catch (error) {
      logger.error('Reactivation scheduling error:', error);
    }
  }

  /**
   * Get users with daily digest enabled
   */
  async getUsersWithDailyDigestEnabled() {
    return this.Lead.collection.db
      .collection('users')
      .find({
        'notificationPrefs.dailyDigest': true,
        isActive: true
      })
      .toArray();
  }

  /**
   * Get today's stats for a user
   */
  async getTodayStats(userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [newLeads, hotLeads, conversions] = await Promise.all([
      this.Lead.countDocuments({ userId: userId, createdAt: { $gte: today } }),
      this.Lead.countDocuments({ userId: userId, isHotLead: true, status: { $in: ['new', 'contacted', 'qualified'] } }),
      this.Lead.countDocuments({ userId: userId, status: 'deal_closed', convertedAt: { $gte: today } })
    ]);

    return { newLeads, hotLeads, conversions };
  }

  /**
   * Manually trigger automation for a specific lead
   */
  async triggerForLead(leadId, templateId) {
    const lead = await this.Lead.findById(leadId);
    if (!lead) throw new Error('Lead not found');

    const template = this.templates[templateId];
    if (!template) throw new Error('Template not found');

    await this.executeAutomationForLead(lead, template);
  }

  /**
   * Stop scheduler (for testing)
   */
  stop() {
    this.isRunning = false;
    logger.info('⏹️ Automation scheduler stopped');
  }
}

module.exports = RealEstateAutomation;
