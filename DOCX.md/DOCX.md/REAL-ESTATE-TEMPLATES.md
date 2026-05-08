# Real Estate Automation Templates (WhatsApp + Email)

## 📱 WhatsApp Templates (Pre-built Sequences)

### Template 1: Auto-Response (0–30 seconds after lead)
```
Hi {lead_name}! Thanks for your inquiry about {property_type} in {location}.

I'm {agent_name}, your real estate consultant. I can help you find the perfect property.

Are you looking to buy or rent? And what's your budget range?
```

**Trigger:** New lead arrives
**Timing:** 0 seconds
**Goal:** Qualify immediately

---

### Template 2: Property Details (After qualification)
```
Great! Based on what you're looking for, I have these options for you:

1. {property_name_1} - {budget_1} - {bhk_1}BHK - {area}sft - {locality_1}
2. {property_name_2} - {budget_2} - {bhk_2}BHK - {area}sft - {locality_2}
3. {property_name_3} - {budget_3} - {bhk_3}BHK - {area}sft - {locality_3}

Which one interests you? I can schedule a site visit today/tomorrow.
```

**Trigger:** Lead responds with budget + intent
**Timing:** Immediate
**Goal:** Send property options

---

### Template 3: Site Visit Confirmation
```
✅ Site visit confirmed!

📅 Date: {visit_date}
🕐 Time: {visit_time}
📍 Property: {property_name}
📍 Address: {property_address}

I'll meet you there. My number: {agent_phone}.

Please bring: ID proof + 1 copy. See you! 🏠
```

**Trigger:** Lead agrees to visit
**Timing:** Immediately after booking
**Goal:** Confirm details

---

### Template 4: Site Visit Reminder (1 hour before)
```
🔔 Reminder: Site visit in 1 hour!

📍 {property_name}
🕐 {visit_time}
📍 {property_address}

Running late? Let me know. Otherwise, see you soon! 👋
```

**Trigger:** Calendar event 1 hour before
**Timing:** Automated
**Goal:** Reduce no-shows

---

### Template 5: Post-Visit Follow-up (24 hours after)
```
Hi {lead_name}, hope you liked the {property_name}!

Quick question: 1–10, how likely are you to book this property?

If any doubts, let's discuss. I can also show you alternatives.
```

**Trigger:** 24h after site visit
**Timing:** Automated
**Goal:** Gauge interest & address objections

---

### Template 6: Post-Visit Follow-up (Day 3)
```
Hi {lead_name}, just checking in.

Did you have any questions about the {property_name}? 

I can arrange a second visit if needed, or show you other options in your budget.
```

**Trigger:** 3 days after visit, no response
**Timing:** Automated
**Goal:** Re-engage

---

### Template 7: Dead Lead Re-activation (30 days)
```
Hi {lead_name}, long time!

We've got some new properties in {location} that match your {budget} budget:

- {new_property_1} - {price_1}
- {new_property_2} - {price_2}

Interested in a quick tour? 🏠
```

**Trigger:** 30 days inactive
**Timing:** Monthly re-engagement
**Goal:** Reactivate cold leads

---

### Template 8: Offer/Deal Closing
```
🎉 Congratulations, {lead_name}!

Your offer for {property_name} at {price} has been accepted!

Next steps:
1️⃣ Pay 10% advance
2️⃣ Sign agreement
3️⃣ Apply for home loan (if needed)

Let's complete the paperwork this week. When are you free?
```

**Trigger:** Lead ready to buy
**Timing:** Immediately
**Goal:** Convert to sale

---

### Template 9: Lost Lead Recovery
```
Hi {lead_name}, not a problem if you chose another property.

I'm here if you need anything in the future. Keep in touch! 👍
```

**Trigger:** Lead explicitly says no
**Timing:** Immediate
**Goal:** Leave door open

---

## 📧 Email Templates (Optional, sync with WhatsApp)

### Email 1: Property Details PDF
```
Subject: Your Property Options in {location}

Hi {lead_name},

Attached are PDF brochures for 3 properties matching your criteria:

1. {property_name_1} - {budget_1}
2. {property_name_2} - {budget_2}
3. {property_name_3} - {budget_3}

Let me know which one you'd like to visit. I can schedule a tour today/tomorrow.

Best,
{agent_name}
{agent_phone}
```

---

### Email 2: Monthly Property Newsletter
```
Subject: New Properties in {location} - {month}

Hi {lead_name},

Here are this month's new listings in your preferred area:

- {property_1} - {price} - {features}
- {property_2} - {price} - {features}
- {property_3} - {price} - {features}

Click here to book a site visit: {booking_link}

Regards,
Team {agency_name}
```

---

## 🔄 Workflow Mapping

```
Day 0: Lead arrives → Template 1 (auto)
Day 0: Lead responds → Agent manually engages or Template 2
Day 1: Lead interested → Schedule site visit → Template 3
Day X (1h before): Reminder → Template 4
Day Y (24h after): Follow-up → Template 5
Day Y+3: Second follow-up → Template 6
Day 30: Re-activation → Template 7
Day 60: Second re-activation → Template 7
```

---

## 🔧 Configuration (Backend)

### Store templates in database:

```json
{
  "templateId": "welcome_new_lead",
  "niche": "real_estate",
  "channel": "whatsapp",
  "trigger": "new_lead",
  "timing": "immediate",
  "content": "Hi {lead_name}! Thanks for your inquiry...",
  "variables": ["lead_name", "property_type", "location", "agent_name"],
  "active": true
}
```

### Automation rules:

```javascript
// When lead status changes to "site_visit_scheduled"
automation.trigger("site_view_scheduled")
  .send(template_id: "visit_confirmation")
  .wait(1, "hour")
  .send(template_id: "visit_reminder");

// When lead status changes to "post_visit"
automation.trigger("site_view_completed")
  .wait(24, "hours")
  .send(template_id: "post_visit_followup_day1")
  .wait(3, "days")
  .send(template_id: "post_visit_followup_day3");

// When lead inactive for 30 days
automation.trigger("lead_inactive_30days")
  .send(template_id: "dead_lead_reactivation");
```

---

## 📱 WhatsApp Business API Setup

### Required:
1. **WhatsApp Business Account** (via Meta Business Suite)
2. **Phone number** dedicated to business
3. **Verified template messages** (for proactive messages outside 24h window)
4. **Cloud API** or **On-premises** setup

### Message Types:
- **Session messages:** Free-form within 24h of customer message (use Template 1, 2, 5, 6, 9)
- **Template messages:** Pre-approved, for >24h gaps (use Template 4, 7, 8)

### Rate Limits:
- 1 message/second per phone number (start with 1 number, scale to 5)
- 250k messages/month per business account

### Costs (approximate):
- Session messages: Free
- Template messages: ₹0.20–₹0.50/message
- For 10 agents × 200 leads/month = 2,000 messages = ₹400–₹1,000/month

---

## 📈 Metrics to Track per Template

| Template | Open Rate | Reply Rate | Conversion Impact |
|----------|-----------|------------|-------------------|
| Welcome (T1) | 95% | 60% | Sets first impression |
| Property Details (T2) | 85% | 40% | Drives site visit decision |
| Visit Confirmation (T3) | 98% | 90% | Reduces no-shows |
| Reminder (T4) | 95% | 20% | Prevents no-shows |
| Post-Visit D1 (T5) | 80% | 35% | Gauges interest early |
| Post-Visit D3 (T6) | 70% | 25% | Re-engages hesitant leads |
| Re-activation (T7) | 50% | 10% | Recovers dead leads |

---

## 🛠️ Implementation Checklist

- [ ] Add `templates` collection to MongoDB
- [ ] Create admin UI to manage templates
- [ ] Build automation rule engine
- [ ] Integrate WhatsApp Business API
- [ ] Set up scheduling (cron/job queue for reminders)
- [ ] Add template variables (lead data merge)
- [ ] Test with 10 fake leads
- [ ] Deploy to production with real templates approved by Meta

---

**Next:** Implement these templates in `backend/services/automation.js` and add UI in `frontend-web/src/components/Templates.js`.
