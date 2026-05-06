/**
 * Real Estate Lead Scoring Service
 * AI-powered scoring algorithm tailored for real estate leads
 */

class RealEstateLeadScorer {
  constructor() {
    this.weights = {
      budgetMatch: 20,          // 0–20 points
      timelineMatch: 15,        // 0–15 points
      engagementLevel: 25,      // 0–25 points
      sourceQuality: 10,        // 0–10 points
      responsiveness: 20,       // 0–20 points
      propertyMatch: 10         // 0–10 points
    };
  }

  /**
   * Calculate lead score (0–100) based on real estate specific factors
   */
  async calculateScore(lead) {
    const scores = {
      budgetMatch: this.scoreBudgetMatch(lead),
      timelineMatch: this.scoreTimeline(lead),
      engagementLevel: this.scoreEngagement(lead),
      sourceQuality: this.scoreSource(lead),
      responsiveness: this.scoreResponsiveness(lead),
      propertyMatch: this.scorePropertyMatch(lead)
    };

    // Calculate weighted total
    let totalScore = 0;
    Object.keys(scores).forEach(key => {
      totalScore += scores[key] * (this.weights[key] / 100);
    });

    return {
      score: Math.min(100, Math.round(totalScore)),
      breakdown: scores,
      recommendation: this.getRecommendation(totalScore)
    };
  }

  /**
   * 1. Budget Match: How well lead's budget matches inventory (0–20)
   * - Exact match (+20)
   * - Within 20% range (+15)
   * - Within 50% range (+10)
   * - Outside range (+5)
   */
  scoreBudgetMatch(lead) {
    if (!lead.budget?.min || !lead.budget?.max) return 5; // No budget info = low score

    const avgLeadBudget = (lead.budget.min + lead.budget.max) / 2;
    
    // TODO: Pull avg property price for that city/locality from config
    const avgInventoryPrice = this.getAvgInventoryPrice(lead.location?.city, lead.propertyType);
    
    if (!avgInventoryPrice) return 10; // Can't determine → neutral

    const ratio = avgLeadBudget / avgInventoryPrice;

    if (ratio >= 0.9 && ratio <= 1.1) return 20;  // Perfect match
    if (ratio >= 0.8 && ratio <= 1.2) return 15;  // Good match
    if (ratio >= 0.5 && ratio <= 1.5) return 10;  // Acceptable
    return 5;  // Out of range
  }

  /**
   * 2. Timeline Match: Urgency to buy (0–15)
   * - Immediate (< 30 days): +15
   * - 1–3 months: +12
   * - 3–6 months: +8
   * - 6–12 months: +5
   * - Exploring only: +2
   */
  scoreTimeline(lead) {
    const timelineScores = {
      'Immediate': 15,
      '1-3 months': 12,
      '3-6 months': 8,
      '6-12 months': 5,
      'Exploring': 2
    };
    return timelineScores[lead.readinessTimeline] || 2;
  }

  /**
   * 3. Engagement Level: How engaged is the lead? (0–25)
   * Factors:
   * - Replied to first message: +15
   * - Number of messages exchanged: +5 per 5 messages (max +10)
   * - Asked questions about property: +10
   * - Shared documents (ID, PAN): +10
   * - Total max: 25
   */
  scoreEngagement(lead) {
    let score = 0;

    // Replied to initial AI message?
    if (lead.aiConversationHistory?.some(m => m.sender === 'lead')) {
      score += 15;
    }

    // Message count
    const msgCount = lead.aiConversationHistory?.length || 0;
    score += Math.min(10, Math.floor(msgCount / 5) * 5);

    // Asked questions
    const questionKeywords = ['?', 'what', 'how', 'when', 'where', 'why', 'price', 'emi', 'loan', 'documents'];
    const hasQuestions = lead.aiConversationHistory?.some(m => 
      m.sender === 'lead' && questionKeywords.some(kw => m.message.toLowerCase().includes(kw))
    );
    if (hasQuestions) score += 10;

    // Shared documents
    if (lead.documents?.length > 0) score += 10;

    return Math.min(25, score);
  }

  /**
   * 4. Source Quality: Lead source reliability (0–10)
   * - MagicBricks: +10 (high intent)
   * - 99acres: +10
   * - Website organic: +7
   * - Referral: +8 (trusted)
   * - Social media: +5
   * - Email campaign: +5
   * - Other/unknown: +2
   */
  scoreSource(lead) {
    const sourceScores = {
      magicbricks: 10,
      '99acres': 10,
      housing_com: 8,
      website: 7,
      referral: 8,
      walk_in: 6,
      social_media: 5,
      email_campaign: 5,
      other: 2
    };
    return sourceScores[lead.source] || 2;
  }

  /**
   * 5. Responsiveness: Lead's response speed (0–20)
   * - Responded within 5 min: +20
   * - Within 30 min: +15
   * - Within 1 hour: +10
   * - Within 4 hours: +5
   * - Never responded: +0
   */
  scoreResponsiveness(lead) {
    if (!lead.firstContactAt) return 0;

    const firstMsgTime = lead.aiConversationHistory?.[0]?.timestamp || lead.createdAt;
    const leadFirstResponse = lead.aiConversationHistory?.find(m => m.sender === 'lead')?.timestamp;

    if (!leadFirstResponse) return 0;

    const responseTimeMinutes = (leadFirstResponse - firstMsgTime) / (1000 * 60);

    if (responseTimeMinutes <= 5) return 20;
    if (responseTimeMinutes <= 30) return 15;
    if (responseTimeMinutes <= 60) return 10;
    if (responseTimeMinutes <= 240) return 5;
    return 0;
  }

  /**
   * 6. Property Match: How well does lead's preference match your inventory? (0–10)
   * - Property type matches inventory: +5
   * - Location matches: +3
   * - Budget within range: +2
   */
  scorePropertyMatch(lead) {
    let score = 0;

    // TODO: Check against actual inventory
    // For now: if user specified details → higher score
    if (lead.propertyType && lead.propertyType !== 'Other') score += 5;
    if (lead.location?.locality) score += 3;
    if (lead.budget?.min && lead.budget?.max) score += 2;

    return Math.min(10, score);
  }

  /**
   * Get average inventory price for city + property type (mock for now)
   * In production: query inventory database
   */
  getAvgInventoryPrice(city, propertyType) {
    const mockPrices = {
      Mumbai: { '1BHK': 15000000, '2BHK': 25000000, '3BHK': 40000000, 'Villa': 100000000 },
      Bangalore: { '1BHK': 8000000, '2BHK': 15000000, '3BHK': 25000000, 'Villa': 60000000 },
      Delhi: { '1BHK': 12000000, '2BHK': 20000000, '3BHK': 35000000, 'Villa': 80000000 },
      Pune: { '1BHK': 6000000, '2BHK': 10000000, '3BHK': 18000000, 'Villa': 40000000 },
      Hyderabad: { '1BHK': 5000000, '2BHK': 9000000, '3BHK': 15000000, 'Villa': 35000000 },
      Chennai: { '1BHK': 6000000, '2BHK': 11000000, '3BHK': 20000000, 'Villa': 45000000 }
    };

    return mockPrices[city]?.[propertyType] || 10000000; // default 1 Cr
  }

  /**
   * Get recommendation based on score
   */
  getRecommendation(score) {
    if (score >= 80) return 'HOT - Call immediately';
    if (score >= 60) return 'WARM - Call within 1 hour';
    if (score >= 40) return 'NEUTRAL - Call today';
    if (score >= 20) return 'COLD - Email follow-up';
    return 'DEAD - Ignore or drop';
  }

  /**
   * Bulk score leads (for import)
   */
  async scoreMultipleLeads(leads) {
    const results = [];
    for (const lead of leads) {
      const scored = await this.calculateScore(lead);
      results.push({ leadId: lead._id, ...scored });
    }
    return results;
  }

  /**
   * Update weights (for admin/AI tuning)
   */
  updateWeights(newWeights) {
    this.weights = { ...this.weights, ...newWeights };
  }
}

module.exports = RealEstateLeadScorer;
