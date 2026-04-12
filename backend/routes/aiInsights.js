const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const OpenAI = require('openai');
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');

// Initialize OpenAI client only if API key is available
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// @route   GET /api/insights
// @desc    Get AI-generated business insights
// @access  Private
router.get('/', async (req, res) => {
  try {
    // 1. Gather Real Context Data from DB
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const userId = req.user.id; // Assuming auth middleware attaches user

    // Run queries in parallel for performance
    const [totalConversations, newLeads, revenueData] = await Promise.all([
      Conversation.countDocuments({ userId }),
      Lead.countDocuments({ userId, createdAt: { $gte: startOfMonth } }),
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), status: 'converted' } },
        { $group: { _id: null, total: { $sum: '$value' } } }
      ])
    ]);

    const totalRevenue = revenueData[0]?.total || 0;

    const businessContext = {
      total_conversations: totalConversations,
      new_leads_this_month: newLeads,
      total_revenue: totalRevenue,
      date: new Date().toLocaleDateString()
    };

    // 2. Construct Prompt
    const prompt = `
      Analyze the following business metrics: ${JSON.stringify(businessContext)}.
      Provide 3 short, actionable insights (types: opportunity, warning, or success).
      Return a JSON array of objects with keys: "type", "message".
      Example: [{"type": "opportunity", "message": "..."}]
    `;

    // 3. Call OpenAI API
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful business analyst AI." },
        { role: "user", content: prompt }
      ],
      model: "gpt-3.5-turbo",
      response_format: { type: "json_object" },
    });

    // 4. Parse Response
    const content = completion.choices[0].message.content;
    const parsedData = JSON.parse(content);
    const rawInsights = parsedData.insights || parsedData; // Handle { insights: [...] } or [...]

    const insights = (Array.isArray(rawInsights) ? rawInsights : []).map((item, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      type: ['opportunity', 'warning', 'success'].includes(item.type) ? item.type : 'success',
      message: item.message,
      timestamp: new Date().toISOString()
    }));

    res.json(insights);
  } catch (error) {
    console.error('Error fetching insights:', error);
    
    // Fallback mock data in case of error
    res.json([
      {
        id: 'fallback-1',
        type: 'warning',
        message: 'Could not generate new insights. Please check API configuration.',
        timestamp: new Date().toISOString()
      }
    ]);
  }
});

module.exports = router;