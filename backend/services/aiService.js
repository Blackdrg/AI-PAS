const OpenAI = require('openai');

class AIService {
  constructor() {
    this.openai = process.env.OPENAI_API_KEY ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    }) : null;
    this.enabled = process.env.AI_ENABLED === 'true' && this.openai;
  }

  async scoreLeads(leads) {
    if (!this.enabled) return leads.map(lead => ({ ...lead, score: Math.random() * 100 }));

    const prompt = `Score these leads (0-100) based on engagement, company size, and urgency:
${leads.map(l => `${l.name}: ${l.company}, ${l.email}, ${l.message}`).join('\n')}
Return JSON: [{"id": "...", "score": 85, "reason": "..."}]`;

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.AI_MODEL_INSIGHTS || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const scores = JSON.parse(response.choices[0].message.content);
      return leads.map(lead => {
        const aiScore = scores.find(s => s.id === lead._id?.toString());
        return { ...lead, score: aiScore?.score || 50, aiReason: aiScore?.reason };
      });
    } catch (error) {
      console.error('AI Lead Scoring Error:', error);
      return leads.map(lead => ({ ...lead, score: Math.random() * 100 }));
    }
  }

  async detectAnomalies(data) {
    if (!this.enabled) return { level: 'Normal', confidence: 0.8, alerts: [] };

    const threshold = parseFloat(process.env.AI_ANOMALY_THRESHOLD) || 0.7;
    const recentAlerts = data.filter(d => new Date(d.timestamp) > new Date(Date.now() - 3600000));
    
    if (recentAlerts.length > 10) {
      return { level: 'Critical', confidence: 0.9, alerts: recentAlerts.slice(-5) };
    } else if (recentAlerts.length > 5) {
      return { level: 'Medium', confidence: 0.7, alerts: recentAlerts.slice(-3) };
    }
    
    return { level: 'Normal', confidence: 0.8, alerts: [] };
  }

  async generateInsights(metrics) {
    if (!this.enabled) return { insights: ['System running normally'], recommendations: [] };

    const prompt = `Analyze these business metrics and provide insights:
Conversion Rate: ${metrics.conversionRate}%
Lead Score Avg: ${metrics.avgLeadScore}
Response Time: ${metrics.avgResponseTime}h
Revenue: $${metrics.revenue}

Provide 3 insights and 3 recommendations in JSON format.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.AI_MODEL_INSIGHTS || 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI Insights Error:', error);
      return { insights: ['Unable to generate insights'], recommendations: [] };
    }
  }

  async chatbot(message, context = {}) {
    if (!this.enabled) return "AI chatbot is currently unavailable.";

    const systemPrompt = `You are SmartBiz AI assistant. Help users with:
- Lead management and scoring
- Dashboard navigation
- Business insights
- Automation setup
Keep responses concise and helpful.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.AI_MODEL_AUTOMATION || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 200
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('Chatbot Error:', error);
      return "I'm having trouble processing your request. Please try again.";
    }
  }

  async generateReport(data, type = 'daily') {
    if (!this.enabled) return { summary: 'Report generated', metrics: data };

    const prompt = `Generate a ${type} business report summary:
${JSON.stringify(data, null, 2)}

Include key metrics, trends, and actionable insights.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: process.env.AI_MODEL_INSIGHTS || 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      return {
        summary: response.choices[0].message.content,
        metrics: data,
        generatedAt: new Date(),
        type
      };
    } catch (error) {
      console.error('Report Generation Error:', error);
      return { summary: 'Unable to generate AI summary', metrics: data };
    }
  }
}

module.exports = new AIService();