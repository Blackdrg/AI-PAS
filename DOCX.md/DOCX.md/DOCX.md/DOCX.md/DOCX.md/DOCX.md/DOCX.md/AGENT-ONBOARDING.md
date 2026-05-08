# Agent Onboarding: AI Revenue Engine for Real Estate

## 🎯 Goal: Get agent from signup → first AI message sent in <5 minutes

---

## 📋 Onboarding Flow (4-Step)

### Step 1: Sign Up (1 minute)
**Agent lands on landing page:** airevenueengine.com

**CTA:** "Start Free 14-Day Trial"

**Form fields:**
- Full name
- Email
- Phone number (WhatsApp)
- Agency name
- City
- Password

**Button:** "Create Account & Get Started" → redirects to dashboard

---

### Step 2: Connect WhatsApp (2 minutes)

**Screen:** "Connect your WhatsApp Business number"

**Three options:**

**Option A: Use WhatsApp Business API (Recommended)**
- Click "Connect WhatsApp Business"
- Redirects to Meta Business Suite
- Log in, authorize app
- Phone number connected automatically

**Option B: Use personal WhatsApp (for testing/trial)**
- Enter WhatsApp number
- Receive verification code via SMS/WhatsApp
- Enter code → connected

**Option C: Use "Demo Mode" (no connection)**
- AI simulates sending messages
- Dashboard shows "demo" status

**Success screen:** "WhatsApp connected! ✅ AI will now respond to every inquiry on this number."

---

### Step 3: Import Leads (1 minute)

**Default:** "Pre-loaded with 20 demo leads (for testing)"

**Tabs:**
- **[Demo Mode]** — 20 fake leads already in system (just for testing)
- **[Manual Entry]** — Add leads one-by-one (for small teams)
- **[CSV Upload]** — Upload file (for larger teams)
- **[Connect MagicBricks/99acres]** — Auto-import from property portals (Pro/Enterprise)

**CSV Format:**
```csv
name,phone,email,budget,property_type,location,source
Rahul Sharma,+919876543210,rahul@email.com,"50Lakhs","2BHK","Bandra West",MagicBricks
Priya Singh,+919812345678,priya@email.com,"75Lakhs","3BHK","Andheri East",99acres
```

**Action:** "Skip for now (use demo leads)" → proceed

---

### Step 4: Launch AI (30 seconds)

**Screen:** "You're all set! 🎉"

**Summary card:**
- ✅ WhatsApp connected: +91 XXXXX XXXXX
- ✅ 20 leads loaded
- ✅ AI lead scoring: ON
- ✅ Auto-responder: ON
- ✅ Follow-up sequences: 5 active

**Button:** "Go Live" (one click)

**Result:** Dashboard loads with live data. AI starts responding to leads immediately.

---

## 🎬 First-Time User Experience (FTUE)

### Dashboard (First View)
```
┌────────────────────────────────────────────────┐
│  👋 Welcome, {agent_name}!                     │
│  Your AI is LIVE and responding to leads.       │
├────────────────────────────────────────────────┤
│  📊 Today's Stats                              │
│  • Leads received: 3                           │
│  • Auto-replies sent: 3 ✅                      │
│  • Avg. response time: 8 seconds               │
│  • Hot leads (score >70): 1 🔥                 │
├────────────────────────────────────────────────┤
│  🚀 Quick Actions                               │
│  1. View all leads →                           │
│  2. Customize auto-replies →                   │
│  3. Invite team member →                       │
│  4. Watch 60-sec demo →                        │
└────────────────────────────────────────────────┘
```

### Real-Time Notification (Socket)
**Popup (bottom-right):**
```
🔔 New lead received: "Rahul Sharma - 2BHK, 50Lakhs, Bandra"
   Status: Auto-replied ✅
   AI Score: 85 🔥
   Suggested action: Call immediately
   [View Lead]
```

---

## 🛠️ Post-Onboarding Checklist (Agent)

### Day 1 (Immediate)
- [ ] Verify WhatsApp is connected (check "Last message sent" timestamp)
- [ ] Review incoming leads on dashboard
- [ ] Check AI-suggested priority leads (score >80)
- [ ] Make first sales call (hot lead)
- [ ] Mark lead status (contacted/qualified/site visit)

### Day 3
- [ ] Review conversion metrics
- [ ] Check which auto-replies are performing best
- [ ] Adjust lead scoring thresholds (if needed)
- [ ] Add more leads (CSV import)

### Day 7
- [ ] Compare before/after metrics (response time, conversion)
- [ ] Generate first weekly report
- [ ] Invite team members (if agency)
- [ ] Upgrade plan if lead volume >200/month

---

## 🔧 Support & Troubleshooting

### Issue: "AI not responding to leads"
**Checklist:**
1. Is WhatsApp connected? (Dashboard → Settings → WhatsApp)
2. Is automation toggle ON? (Dashboard → Automation)
3. Is lead status "New"? (Not already contacted)
4. Check logs: Admin panel → Activity → Errors

**Fix:** Reconnect WhatsApp or contact support

---

### Issue: "Wrong property details in auto-reply"
**Fix:** Edit templates → Settings → WhatsApp Templates → Customize `{property_type}` and `{location}` variables

---

### Issue: "Too many leads, can't handle"
**Fix:** Upgrade to Pro/Enterprise tier (500+ leads/month)

---

### Issue: "AI scoring seems inaccurate"
**Fix:** 
1. Check if lead data complete (budget, timeline, property type)
2. Mark some leads as "Hot/Warm/Cold" manually → AI learns
3. Retrain scoring model (Admin → AI Models → Retrain)

---

## 📱 Mobile Onboarding (React Native App)

If agent prefers mobile:

1. **Download app:** Search "AI Revenue Engine" on Play Store/App Store
2. **Login** with same credentials
3. **Enable notifications** (critical for hot lead alerts)
4. **Dashboard** shows:
   - Today's leads (count)
   - Hot leads (score >70)
   - Unread messages
   - Quick action: "Call hot lead" button

**Mobile-only features:**
- Push notification when hot lead arrives
- One-tap call from lead card
- Quick-reply templates
- Daily digest notification

---

## 🎓 Training Materials (Built-in)

### 60-Second Video Tutorials
Embedded in onboarding flow:
1. "How to import leads from MagicBricks" (1 min)
2. "How to view hot leads" (1 min)
3. "How to update lead status" (1 min)
4. "How to review AI suggestions" (1 min)
5. "How to read your revenue dashboard" (1 min)

### Interactive Walkthrough
- Tooltips highlight UI elements on first login
- "Next" button guides through 5 screens
- Progress bar: "Setup 0% → 20% → 40% → 60% → 80% → 100%"

---

## 🧪 Testing Mode (Try Before Going Live)

**Button:** "Test with fake leads first"

**Mode: Simulation**
- Dashboard shows "Simulation Mode" banner
- Fake leads appear every 5 seconds
- AI sends messages to your WhatsApp (you see them)
- Score updates in real-time
- No real data stored

**Goal:** Agent sees it working before connecting real leads

**Exit test:** "Go Live" button replaces "Test Mode"

---

## 🎯 Early Win Milestones (Celebrate with agent)

**Milestone 1: First lead responded** (within 30s)
🎉 Notification: "Your AI just responded to your first lead in 8 seconds!"

**Milestone 2: First site visit booked** (via automation)
🎉 Notification: "Auto-booking works! Lead {name} booked site visit for {date}."

**Milestone 3: First deal closed** (attributed)
🎉 Notification: "Congrats! Lead from AI converted to deal. ₹{amount} revenue. Want case study?"

---

## 💬 Support Channels

| Issue | Channel | Response Time |
|-------|---------|---------------|
| WhatsApp not connected | Live chat | <5 min |
| Lead not receiving messages | WhatsApp support | <15 min |
| Dashboard error | Email + screen recording | <2h |
| Feature request | Feedback form | 24h |

**In-app support:**
- Bottom-right chat widget: "Ask ELLA" (AI support bot)
- Button: "Contact human support" → opens WhatsApp with support team

---

## 📊 Onboarding Metrics (Track Success)

| Metric | Target |
|--------|--------|
| Time to first AI message sent | <2 min |
| Onboarding completion rate | >90% |
| Day 7 retention rate | >80% |
| Time to value (first hot lead) | <1 hour |
| First closed deal (attributed) | <30 days |

---

## 🔄 Advanced Onboarding (Pro/Enterprise)

### Team Setup (Agency with 5+ agents)
1. **Invite agents** via email (bulk upload CSV)
2. **Assign leads** to agents (round-robin or skill-based)
3. **Agent-specific dashboards** (each sees their leads)
4. **Owner dashboard** (sees all agents' performance)
5. **Team leaderboard** (who's closing most)

### Custom Workflows
- Create custom automation sequences
- Set custom lead scoring weights
- Add custom fields (project name, flat number)
- Integrate with agency CRM

### API Access
- Webhook notifications on lead events
- Push to external systems
- Custom reporting via API

---

## 🎬 Quick-Start Checklist (For Agent)

**Day 1:**
- [ ] Sign up
- [ ] Connect WhatsApp
- [ ] Import leads (or use demo)
- [ ] Go live
- [ ] Watch 60-second demo video

**Day 2:**
- [ ] Review today's leads
- [ ] Call hot leads (score >80)
- [ ] Mark follow-ups in calendar

**Day 3:**
- [ ] Check automation logs
- [ ] Adjust templates if needed
- [ ] Add more leads

**Day 7:**
- [ ] Review weekly metrics
- [ ] Identify top-converting lead sources
- [ ] Plan next week's outreach

---

**Philosophy:** <5 minutes from signup to value. If agent doesn't see results in 24 hours, they'll churn. Make day 1 a wow moment.

**Key metric:** First AI message sent → success. Everything else is bonus.
