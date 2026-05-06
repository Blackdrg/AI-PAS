const nodemailer = require('nodemailer');
const twilio = require('twilio');

class NotificationService {
  constructor() {
    this.emailTransporter = this.setupEmail();
    this.twilioClient = this.setupTwilio();
  }

  setupEmail() {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
    
    return nodemailer.createTransporter({
      service: process.env.EMAIL_PROVIDER || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  setupTwilio() {
    if (!process.env.TWILIO_SID || !process.env.TWILIO_AUTH_TOKEN) return null;
    return twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  }

  async sendEmail(to, subject, html, template = null) {
    if (!this.emailTransporter) return { success: false, error: 'Email not configured' };

    const mailOptions = {
      from: `${process.env.EMAIL_FROM_NAME || 'SmartBiz AI'} <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: template ? this.getEmailTemplate(template, { subject, content: html }) : html
    };

    try {
      const result = await this.emailTransporter.sendMail(mailOptions);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('Email Error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendSMS(to, message) {
    if (!this.twilioClient || process.env.SMS_ENABLED !== 'true') {
      return { success: false, error: 'SMS not configured' };
    }

    try {
      const result = await this.twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to
      });
      return { success: true, sid: result.sid };
    } catch (error) {
      console.error('SMS Error:', error);
      return { success: false, error: error.message };
    }
  }


  /**
   * Send WhatsApp message via WhatsApp Business API
   * @param {Object} options - { to, message, templateId?, variables? }
   * - to: phone number (with country code)
   * - message: text content (for session messages)
   * - templateId: name of pre-approved template (for template messages)
   * - variables: object of template variables if using template
   */
  async sendWhatsApp({ to, message, templateId, variables = {} }) {
    // For development/demo mode without real WhatsApp credentials
    if (!process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
      console.log(`[WhatsApp Demo] To: ${to}, Message: ${message}`);
      return {
        success: true,
        message: 'WhatsApp message simulated (no credentials)',
        mock: true
      };
    }

    try {
      const url = `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

      // Determine message type
      let payload;

      if (templateId) {
        // Send as pre-approved template (for messages outside 24h window)
        payload = {
          messaging_product: 'whatsapp',
          to: to.replace(/\D/g, ''),
          type: 'template',
          template: {
            name: templateId,
            language: { code: 'en' },
            components: []
          }
        };
      } else {
        // Send as session text message (within 24h window)
        payload = {
          messaging_product: 'whatsapp',
          to: to.replace(/\D/g, ''),
          type: 'text',
          text: { body: message }
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok) {
        return {
          success: true,
          messageId: result.messages?.[0]?.id
        };
      } else {
        console.error('WhatsApp API Error:', result);
        return {
          success: false,
          error: result.error?.message || 'WhatsApp API error'
        };
      }
    } catch (error) {
      console.error('WhatsApp Error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendAlert(alert, channels = ['email']) {
    const results = {};
    
    if (channels.includes('email') && alert.email) {
      results.email = await this.sendEmail(
        alert.email,
        `Alert: ${alert.title}`,
        `<h2>${alert.title}</h2><p>${alert.message}</p><p>Priority: ${alert.priority}</p>`,
        'alert'
      );
    }

    if (channels.includes('sms') && alert.phone) {
      results.sms = await this.sendSMS(
        alert.phone,
        `ALERT: ${alert.title} - ${alert.message}`
      );
    }

    return results;
  }

  async sendWelcomeEmail(user) {
    const html = `
      <h1>Welcome to ${process.env.COMPANY_NAME || 'SmartBiz AI'}!</h1>
      <p>Hi ${user.name},</p>
      <p>Thank you for joining our platform. You can now access your dashboard and start automating your business processes.</p>
      <a href="${process.env.APP_URL}/dashboard" style="background: #3B82F6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a>
    `;
    
    return await this.sendEmail(user.email, 'Welcome to SmartBiz AI', html, 'welcome');
  }

  async sendReportEmail(recipients, report) {
    const html = `
      <h2>${report.type.charAt(0).toUpperCase() + report.type.slice(1)} Report</h2>
      <p><strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleString()}</p>
      <div>${report.summary}</div>
      <h3>Key Metrics:</h3>
      <ul>
        ${Object.entries(report.metrics).map(([key, value]) => 
          `<li><strong>${key}:</strong> ${value}</li>`
        ).join('')}
      </ul>
    `;

    const results = [];
    for (const email of recipients) {
      results.push(await this.sendEmail(email, `${report.type} Report`, html, 'report'));
    }
    return results;
  }

  getEmailTemplate(templateName, data) {
    const templates = {
      welcome: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #3B82F6; color: white; padding: 20px; text-align: center;">
            <h1>${process.env.COMPANY_NAME || 'SmartBiz AI'}</h1>
          </div>
          <div style="padding: 20px;">
            ${data.content}
          </div>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666;">
            © ${new Date().getFullYear()} ${process.env.COMPANY_NAME || 'SmartBiz AI'}. All rights reserved.
          </div>
        </div>
      `,
      alert: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #EF4444;">
          <div style="background: #EF4444; color: white; padding: 15px;">
            <h2>🚨 System Alert</h2>
          </div>
          <div style="padding: 20px;">
            ${data.content}
          </div>
        </div>
      `,
      report: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #10B981; color: white; padding: 20px;">
            <h2>📊 ${data.subject}</h2>
          </div>
          <div style="padding: 20px;">
            ${data.content}
          </div>
        </div>
      `
    };

    return templates[templateName] || data.content;
  }
}

module.exports = new NotificationService();