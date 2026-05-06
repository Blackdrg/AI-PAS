const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { OpenAI } = require('openai');
const mongoose = require('mongoose');
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');

// All dashboard routes require authentication
router.use(auth.protect);

// Initialize OpenAI client conditionally
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// Get real estate focused dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    let currentStart, currentEnd;
    if (startDate && endDate) {
      currentStart = new Date(startDate);
      currentEnd = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    } else {
      const now = new Date();
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      currentEnd = now;
    }
    const prevStart = new Date(currentStart.getTime() - (currentEnd - currentStart));
    const prevEnd = new Date(currentStart.getTime() - 1);

    // Parallel queries for performance
    const [
      todayLeads,
      todayAvgResponseTime,
      hotLeadsCount,
      conversionRateData,
      totalLeads,
      leadsLastPeriod,
      revenueData,
      avgResponseTimeLastWeek
    ] = await Promise.all([
      // Today's leads
      Lead.countDocuments({
        userId,
        createdAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }),
      // Avg response time today
      Lead.aggregate([
        { $match: { 
            userId: new mongoose.Types.ObjectId(userId),
            lastWhatsAppAt: { $exists: true },
            createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
          } 
        },
        { 
          $group: { 
            _id: null, 
            avgTime: { $avg: { 
              $subtract: ["$lastWhatsAppAt", "$createdAt"] 
            } } 
          } 
        }
      ]),
      // Hot leads count
      Lead.countDocuments({ userId, isHotLead: true, status: { $in: ['new', 'contacted', 'qualified'] } }),
      // Conversion rate
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), createdAt: { $gte: currentStart, $lte: currentEnd } } },
        { $group: { _id: null, total: { $sum: 1 }, converted: { $sum: { $cond: [{ $eq: ["$status", "deal_closed"] }, 1, 0] } } } }
      ]),
      // Total leads this period
      Lead.countDocuments({ userId, createdAt: { $gte: currentStart, $lte: currentEnd } }),
      // Total leads last period
      Lead.countDocuments({ userId, createdAt: { $gte: prevStart, $lte: prevEnd } }),
      // Revenue (closed deals)
      Lead.aggregate([
        { $match: { 
            userId: new mongoose.Types.ObjectId(userId), 
            status: 'deal_closed',
            actualDealValue: { $gt: 0 },
            convertedAt: { $gte: currentStart, $lte: currentEnd }
          } 
        },
        { $group: { _id: null, total: { $sum: "$actualDealValue" } } }
      ]),
      // Avg response time last week
      Lead.aggregate([
        { $match: { 
            userId: new mongoose.Types.ObjectId(userId),
            lastWhatsAppAt: { $exists: true },
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          } 
        },
        { 
          $group: { 
            _id: null, 
            avgTime: { $avg: { $subtract: ["$lastWhatsAppAt", "$createdAt"] } } 
          } 
        }
      ])
    ]);

    // Calculate metrics
    const avgResponseTimeMs = todayAvgResponseTime[0]?.avgTime || avgResponseTimeLastWeek[0]?.avgTime || 0;
    const avgResponseTimeSeconds = Math.round(avgResponseTimeMs / 1000);

    const conversion = conversionRateData[0];
    const conversionRate = conversion?.total > 0 ? Math.round((conversion.converted / conversion.total) * 100) : 0;

    const totalRevenue = revenueData[0]?.total || 0;

    // Calculate week-over-week growth
    const weeklyGrowth = leadsLastPeriod > 0 
      ? Math.round(((totalLeads - leadsLastPeriod) / leadsLastPeriod) * 100)
      : 0;

    // Build response
    const stats = {
      todayLeads: todayLeads || 0,
      avgResponseTime: avgResponseTimeSeconds,
      hotLeadsCount: hotLeadsCount || 0,
      conversionRate: conversionRate,
      revenueForecast: totalRevenue,
      weeklyConversion: 0, // Could calculate weekly delta
      monthlyGrowth: weeklyGrowth
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get chart data
router.get('/charts', async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;
    
    let start, end;
    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(new Date(endDate).setHours(23, 59, 59, 999));
    } else {
      end = new Date();
      start = new Date();
      start.setDate(start.getDate() - 7);
    }

    const getDailyData = async (model) => {
      return await model.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);
    };

    const getConversionData = async () => {
      return await Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            total: { $sum: 1 },
            converted: {
              $sum: { $cond: [{ $eq: ["$status", "converted"] }, 1, 0] }
            }
          }
        },
        { $sort: { _id: 1 } }
      ]);
    };

    const getLeadStatusData = async () => {
      return await Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: "$status",
            value: { $sum: 1 }
          }
        },
        { $project: { name: "$_id", value: 1, _id: 0 } }
      ]);
    };

    const [conversationData, leadData, conversionRawData, leadStatusData] = await Promise.all([
      getDailyData(Conversation),
      getDailyData(Lead),
      getConversionData(),
      getLeadStatusData()
    ]);

    const formatData = (data) => data.map(item => ({ date: item._id, count: item.count }));
    const conversionRate = conversionRawData.map(item => ({
      date: item._id,
      rate: item.total > 0 ? Math.round((item.converted / item.total) * 100) : 0
    }));

    const chartData = {
      conversations: formatData(conversationData),
      leads: formatData(leadData),
      leadStatusDistribution: leadStatusData,
      conversionRate,
      automation: [ // Mocked
        { date: '2024-01-01', success: 85, total: 100 },
        { date: '2024-01-02', success: 90, total: 105 },
        { date: '2024-01-03', success: 88, total: 110 },
        { date: '2024-01-04', success: 92, total: 115 },
        { date: '2024-01-05', success: 95, total: 120 },
        { date: '2024-01-06', success: 93, total: 125 },
        { date: '2024-01-07', success: 96, total: 130 },
      ],
    };

    res.json(chartData);
  } catch (error) {
    console.error('Error fetching charts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get activity feed
router.get('/activities', async (req, res) => {
  try {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
        }
      };
    }
    
    const [recentLeads, recentConvos] = await Promise.all([
      Lead.find({ userId, ...dateFilter }).sort({ createdAt: -1 }).limit(10),
      Conversation.find({ userId, ...dateFilter }).sort({ createdAt: -1 }).limit(10)
    ]);

    const activities = [];

    recentLeads.forEach(lead => {
      activities.push({
        id: lead._id,
        type: 'lead',
        description: `New lead created: ${lead.name || lead.email}`,
        timestamp: lead.createdAt,
        user: 'System'
      });
    });

    recentConvos.forEach(convo => {
      activities.push({
        id: convo._id,
        type: 'conversation',
        description: `New conversation on ${convo.platform}`,
        timestamp: convo.createdAt,
        user: 'AI Assistant'
      });
    });

    // Sort combined list by timestamp desc and take top 10
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json(activities.slice(0, 10));
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get AI insights
router.get('/insights', async (req, res) => {
  try {
    if (!openai) {
      return res.status(503).json({
        error: 'AI insights service unavailable',
        message: 'OpenAI API key not configured'
      });
    }

    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    let currentStart, currentEnd, prevStart, prevEnd;

    if (startDate && endDate) {
      currentStart = new Date(startDate);
      currentEnd = new Date(new Date(endDate).setHours(23, 59, 59, 999));
      const diff = currentEnd - currentStart;
      prevEnd = new Date(currentStart.getTime() - 1);
      prevStart = new Date(prevEnd.getTime() - diff);
    } else {
      const now = new Date();
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      currentEnd = now;
      prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    }

    // Get dynamic KPI data
    const [
      totalConversations,
      conversationsLastMonth,
      newLeads,
      leadsLastMonth,
      revenueAgg
    ] = await Promise.all([
      Conversation.countDocuments({ userId, createdAt: { $gte: currentStart, $lte: currentEnd } }),
      Conversation.countDocuments({ userId, createdAt: { $gte: prevStart, $lte: prevEnd } }),
      Lead.countDocuments({ userId, createdAt: { $gte: currentStart, $lte: currentEnd } }),
      Lead.countDocuments({ userId, createdAt: { $gte: prevStart, $lte: prevEnd } }),
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId), status: 'converted', createdAt: { $gte: currentStart, $lte: currentEnd } } },
        { $group: { _id: null, total: { $sum: '$value' } } }
      ])
    ]);

    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? '+100%' : '0%';
      const percent = Math.round(((current - previous) / previous) * 100);
      return `${percent >= 0 ? '+' : ''}${percent}%`;
    };

    const totalRevenue = revenueAgg[0]?.total || 0;

    const kpis = [
      { title: 'Total Conversations', value: totalConversations.toLocaleString(), change: calculateChange(totalConversations, conversationsLastMonth) },
      { title: 'New Leads', value: newLeads.toLocaleString(), change: calculateChange(newLeads, leadsLastMonth) },
      { title: 'Automation Success Rate', value: '94%', change: '+2%' },
      { title: 'Revenue Generated', value: `$${totalRevenue.toLocaleString()}`, change: '+15%' },
    ];

    const prompt = `Based on the following business KPIs, provide 3-4 key insights and recommendations for a small business owner:

KPIs:
${kpis.map(kpi => `- ${kpi.title}: ${kpi.value} (${kpi.change})`).join('\n')}

Please provide actionable insights that could help improve business performance. Keep it concise and professional.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a business analyst providing insights for SME owners.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const insights = completion.choices[0].message.content;

    res.json({ insights });
  } catch (error) {
    console.error('Error generating AI insights:', error);
    res.status(500).json({
      error: 'Failed to generate insights',
      message: error.message
    });
  }
});

module.exports = router;
