# Pitch.md — AI Revenue Engine (Real Estate Automation) — System Architecture & Technical Deep Dive

> Generated from the current repository contents. This document is intended to be investor-/enterprise-ready: architecture, frontend, backend, AI/ML, data model, server + DB + connections, pipelines, and operational details.

---

## 1) Executive Summary (What the system does)

**AI Revenue Engine** is a multi-service platform for real estate businesses that:

1. Captures leads (web/app/automation sources) into a unified CRM-style store.
2. Scores each lead automatically using an **AI/ML-style scoring service** (present in code as RealEstateLeadScorer and integrated into lead lifecycle).
3. Runs **automation sequences** (follow-ups, confirmation, visit reminders) triggered by lead events and lead state transitions.
4. Sends notifications via **WhatsApp Business API** (Graph API), plus **Email (Nodemailer)** and **SMS (Twilio)** when configured.
5. Provides real-time dashboards and operational/admin tooling:
   - Frontend user dashboard & leads UI
   - Admin “comprehensive” dashboard for security/metrics/settings
   - Streamlit analytics container
   - Monitoring (Prometheus + Grafana) and logging (ELK/logstash pipeline)

---

## 2) System Architecture (High-level)

### 2.1 Runtime topology (Container / deployment)

The repository supports production wiring through **docker-compose.production.yml**. Typical components:

- **Nginx** (reverse proxy, optional SSL termination)
- **Backend API** (Node.js/Express + Socket.IO)
- **Frontend Web** (Next.js, user-facing)
- **Admin Frontend** (Next.js, operational console)
- **Streamlit Dashboard** (analytics)
- **MongoDB** (primary database)
- **Redis** (caching + rate limiting/sessions support)
- **Prometheus** + **Grafana** (metrics)
- **Elasticsearch + Logstash + Kibana** (log aggregation)
- **Backup service** (scripted backup orchestration)

### 2.2 Request/response and event flow

**Lead lifecycle flow** (simplified):

1. Frontend calls Backend:
   - `POST /api/leads` to create a lead
2. Backend:
   - authenticates request (`protect` middleware)
   - computes score using `RealEstateLeadScorer` (if initialized)
   - flags hot leads (`score >= 80`)
   - persists lead to MongoDB
3. Backend emits real-time events via Socket.IO:
   - `user_${userId}` room gets `new_lead` / `lead_updated`
4. Automation service triggers follow-ups based on lead events & status changes:
   - `RealEstateAutomation` (cron scheduler, sequences)
   - NotificationService sends WhatsApp/email/SMS depending on configuration
5. Dashboards refresh in real-time (user + admin views), and reporting endpoints aggregate data from MongoDB.

**Operational flow** (metrics/logs):
- Backend exposes `GET /metrics` and uses Prometheus middleware.
- Logs are stored in `backend/logs/` and can be collected by Logstash pipeline.

---

## 3) Backend (Node.js/Express)

### 3.1 Entry point & server stack

**File:** `backend/server.js`

Key components initialized:

- Express + HTTP server
- **Socket.IO** (`new Server(server, { cors: ... })`) for real-time updates
- MongoDB connection via `./config/db.js`
- Services:
  - `RealEstateLeadScorer` (scores existing leads on startup)
  - `RealEstateAutomation(Lead, notificationService)` (automation scheduler)
- Middleware:
  - `compression`, `helmet`
  - `cors`
  - `cookie-parser`
  - `express.json` and `express.urlencoded`
  - `metricsMiddleware` (+ `/metrics` endpoint)
  - `securityHeaders`, rate limiting (`rateLimiters`)
  - `cacheMiddleware`
  - centralized `errorHandler`

### 3.2 Route groups (core API)

From `backend/server.js`, these route modules are mounted:

- `/api/auth` → `routes/auth.js`
- `/api/auth/simple` (or similar via `authSimpleRoutes`) → `routes/authSimple.js`
- `/api/dashboard` → `routes/dashboard.js`
- `/api/admin` → `routes/admin.js` + `routes/adminComprehensive.js` (admin protected)
- `/api/notifications` → `routes/notifications.js`
- `/api/insights` → `routes/aiInsights.js`
- `/api/report` → `routes/report.js`
- `/api/plans` → `routes/plans.js`
- `/api/leads` → `routes/leads.js` (lead CRUD + scoring integration)
- `/api/conversations` → `routes/conversations.js`
- `/api/webhooks` → `routes/webhooks.js` (webhook-driven lead/conversation events)
- `/api/analytics` → `routes/analytics.js`
- `/api/export` → `routes/export.js`
- `/api/search` → `routes/search.js`

Plus feature-specific groups:
- `/api/automation` → `routes/automation.js` (automation templates / triggers)
- `/api/scoring` → `routes/scoring.js` (scoring endpoints + analytics)
- `/api/demo` → `routes/demo.js` (demo data + simulation)

### 3.3 Authentication/authorization

Backend uses:
- `middleware/auth.js` with `protect` and `authorize`.
- Admin endpoints enforce `req.user.role === 'admin'` (see `adminComprehensive.js`).

### 3.4 Real-time updates (Socket.IO)

- Socket.IO server is created on the same HTTP server.
- In `routes/leads.js`, upon lead create/update:
  - `io.to('user_${req.user.id}').emit('new_lead', ...)`
  - `io.to('user_${req.user.id}').emit('lead_updated', ...)`

Room strategy: `user_${userId}`.

### 3.5 Health + observability endpoints

- `GET /health` returns:
  - environment
  - uptime
  - MongoDB connection state
  - automation running status
  - scoring initialization state
- `GET /metrics` exposes Prometheus metrics.
- `GET /api/system/health` is a backward-compatible alias of `/health` response shape.

---

## 4) Backend data model (MongoDB / Mongoose)

Models live under `backend/models/`.

### 4.1 Core collections (as evidenced by models)

- `User` (`models/User.js`)
- `Lead` (`models/Lead.js`)
- `Conversation` (`models/Conversation.js`)
- `ELLAConversation` (`models/ELLAConversation.js`)
- `Notification` (`models/Notification.js`)
- `Plan` (`models/Plan.js`)
- `AdminLog` (`models/AdminLog.js`)
- `SecurityEvent` (`models/SecurityEvent.js`)
- `SystemMetrics` (`models/SystemMetrics.js`)
- `SystemSettings` (`models/SystemSettings.js`)

### 4.2 Lead object (fields inferred from usage)

From routes/services references:

- Basic identifiers:
  - `_id`, `userId`
- Real estate fields:
  - `propertyType`, `budget` (likely min/max)
  - `location` (city/locality)
  - `source` (MagicBricks/99acres/etc.)
- CRM state:
  - `status` (e.g., `new`, `contacted`, `qualified`, `deal_closed`, `lost`)
  - timestamps:
    - `createdAt`
    - `lastContactedAt`
    - `convertedAt`
    - `lastWhatsAppAt`
- AI scoring:
  - `score` (0–100)
  - `scoreBreakdown`
  - `isHotLead` (derived/flagged)
- Notification metrics:
  - `whatsappMessageCount`

### 4.3 Conversation object (multi-channel)

From model references:
- `Conversation` includes fields for multi-channel activity (web/mobile/whatsapp/sms/email).

### 4.4 SystemSettings & feature toggles

`SystemSettings` supports:
- categories and typed values (e.g., boolean)
- used by admin endpoints for toggling system features.

---

## 5) AI / ML capabilities

### 5.1 Lead scoring (RealEstateLeadScorer)

**File:** `backend/services/realEstateLeadScorer.js`

Behavior confirmed by integration:
- Instantiated in `backend/server.js` as `leadScorer`.
- On startup:
  - `RealEstateLeadScorer.scoreExistingLeads(Lead)`
- On lead creation/update:
  - `routes/leads.js` calls:
    - `leadScorer.calculateScore(leadData)`
  - sets:
    - `leadData.score`
    - `leadData.scoreBreakdown`
- Hot lead rule:
  - `score >= 80 → isHotLead = true`

Scoring approach is described as a **6-dimension algorithm** in README-like documentation; code references indicate engagement timeline and other factors.

### 5.2 AI service integration (OpenAI)

**File:** `backend/services/aiService.js`

- Initializes OpenAI client only if `OPENAI_API_KEY` is configured.
- Uses prompt-based scoring/analysis returning JSON.

This provides an AI layer for:
- lead evaluation
- generating reasons/recommendations
- potential analytics insights

### 5.3 ELLA assistant / conversation AI

**File:** `backend/services/ellaService.js` and routes:
- `backend/routes/ai.js`
- `backend/routes/aiInsights.js`

These indicate an assistant layer (“ELLA”) for:
- generating responses
- insights derived from lead/conversation context

### 5.4 Security analytics “AI-like” anomaly level

In `backend/server.js`:
- `GET /api/ai-analysis`
- Uses rule-based anomaly detection state (`logs`, `alerts`, `settings.aiEnabled`) to return:
  - anomalyLevel: Normal / Suspicious / Critical
  - confidenceScores

---

## 6) Automation & pipelines (cron + event-driven)

### 6.1 Automation scheduler

**File:** `backend/services/realEstateAutomation.js`

Characteristics:
- Uses cron scheduling (`node-cron`).
- Runs multiple schedules:
  - every minute: process due follow-ups
  - daily digest (e.g., 9 AM)
  - daily reactivation campaigns (e.g., 6 PM)

### 6.2 Automation sequences (templates)

Automation service builds multiple step templates with:
- `id` (e.g., `new_lead_welcome`, `visit_confirmation`, `visit_reminder`, `visit_reminder`, etc.)
- `trigger` (e.g., `lead_created`, `site_visit_scheduled`)
- `delay` values (0, 1h_before, 24h, 3d, 30d)
- `channel` typically `whatsapp`
- message `template` with placeholders such as `{name}`, `{propertyType}`, `{location}`

### 6.3 Notification pipeline

**File:** `backend/services/notificationService.js`

Supports:
- Email via Nodemailer
- SMS via Twilio
- WhatsApp via **WhatsApp Business API** (Graph API)

WhatsApp behavior:
- If WhatsApp credentials are missing:
  - logs `[...] WhatsApp Demo] To: ... Message: ...`
  - returns `{ success: true, mock: true }` (safe dev mode)
- If configured:
  - POST to:
    `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${WHATSAPP_PHONE_NUMBER_ID}/messages`
  - supports session text or template-based messages.

### 6.4 Queues/caching (partial support)

Repository includes:
- `backend/services/queueService.js` (RabbitMQ-like structure with `amqp.connect` and queues)
- `backend/services/cacheService.js` (Redis)

Even if not fully wired end-to-end, the architecture contains queue + cache abstractions for production scaling.

---

## 7) Frontend architecture

### 7.1 Frontend Web (Next.js)

**Directory:** `frontend-web/`

Key traits:
- Next.js app with multiple pages/components:
  - Landing page
  - Login/Signup
  - Dashboard
  - Leads management
- Real-time updates via WebSocket URL configured as `NEXT_PUBLIC_WS_URL`.

Notable component:
- `frontend-web/src/components/LeadsTable.tsx`

### 7.2 Admin Frontend (Next.js)

**Directory:** `admin-frontend/`

Contains comprehensive admin components for:
- system monitoring
- analytics insights
- AI/ML model management UI
- security center
- user management
- notifications center
- plan management

### 7.3 Shared frontend concerns

- Auth context in `frontend-web/src/context/AuthContext.tsx`
- API helpers in `frontend-web/src/lib/api.ts` (and `admin-frontend/src/utils/api.ts`).
- Protected route handling via `ProtectedRoute` components.

---

## 8) Server, DB, and connections (technical details)

### 8.1 Server processes

- Backend runs as Node server:
  - `backend/server.js`
  - production container uses `backend/Dockerfile.production`

### 8.2 Network / reverse proxy

- `nginx/nginx.conf` manages routing to:
  - Frontend web
  - Admin frontend
  - Backend API
  - Streamlit

### 8.3 Database connections

MongoDB:
- connection uses Mongoose.
- `backend/config/db.js` reads `process.env.MONGO_URI`.

Redis:
- `backend/config/redis.js` and rate limiter middleware support Redis.

### 8.4 Real-time transport

- Socket.IO (websocket/fallback) is attached to backend HTTP server.

### 8.5 External API integrations

WhatsApp Business API:
- Graph API endpoint
- Auth via `WHATSAPP_ACCESS_TOKEN`

OpenAI:
- only if `OPENAI_API_KEY` exists

Email:
- Gmail (configurable provider) using `EMAIL_USER`/`EMAIL_PASS`

Twilio SMS:
- if `TWILIO_SID`/`TWILIO_AUTH_TOKEN` provided and `SMS_ENABLED === 'true'`.

---

## 9) Monitoring, logging, and operations

### 9.1 Metrics (Prometheus)

- Backend uses `backend/middleware/metrics.js`.
- Endpoint:
  - `GET /metrics`

### 9.2 Grafana dashboards

- Dashboards provisioned from `monitoring/grafana/dashboards/`.
- Datasources from `monitoring/grafana/datasources/`.

### 9.3 Logging (ELK)

- Log files produced under:
  - `backend/logs/`
  - docker-compose mounts `./logs:/logs` in the Logstash container.
- `monitoring/logstash/pipeline/` defines ingestion.

### 9.4 Admin operational logging & security events

- `routes/adminComprehensive.js` logs admin actions into `AdminLog`.
- `SecurityEvent` models are used by security dashboard endpoints.

### 9.5 Backups

- `scripts/backup.sh`
- docker-compose includes `backup` service that runs backup daily.

---

## 10) API & data pipelines (endpoint-level)

### 10.1 Lead endpoints

From `backend/routes/leads.js`:

- `GET /api/leads`
  - supports filters:
    `status`, `city`, `source`, `propertyType`, `scoreMin`, `scoreMax`, `search`
  - pagination:
    `page`, `limit`
  - sorting:
    `sortBy`, `order`
- `POST /api/leads`
  - creates lead
  - auto-score via `leadScorer.calculateScore`
  - flags hot leads
  - emits Socket.IO `new_lead`
- `PUT /api/leads/:id`
  - updates lead
  - if `status === 'qualified'`, can re-score
  - emits `lead_updated`
- `DELETE /api/leads/:id`

### 10.2 Dashboard endpoints

- `GET /api/dashboard/stats` (from `backend/routes/dashboard.js`)
  - aggregates leads, hot leads, conversion, revenue forecast

### 10.3 Automation endpoints

- `GET /api/automation/templates`
- `POST /api/automation/trigger/:id`
- `GET /api/automation/status`

(These are referenced in documentation and mounted via `/api/automation`.)

### 10.4 Demo endpoints

- `GET /api/demo/load` (seed 50 leads)
- `POST /api/demo/simulate-lead` (test automation)
- `GET /api/demo/stats`
- `DELETE /api/demo/clear`

---

## 11) Configuration & secrets

### 11.1 Environment variables (production)

From docs and docker-compose.production.yml:

Backend:
- `NODE_ENV`, `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `OPENAI_API_KEY`
- Notifications:
  - `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_PROVIDER`
  - `TWILIO_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
  - `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION`

Frontend:
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_WS_URL`

Monitoring:
- Grafana admin password: `GF_SECURITY_ADMIN_PASSWORD`

---

## 12) Security design highlights

Backend includes:
- Helmet security headers (`helmet`)
- Rate limiting (`backend/middleware/security.js` and `backend/middleware/rateLimiter.js`)
- Auth protection (`middleware/auth.js`)
- Audit log tracking in admin route middleware (`AdminLog.create`)
- Admin “comprehensive” endpoints for security center and system controls

---

## 13) Feature map (ALL features as represented in repo)

### 13.1 Core business features
- Lead capture & CRUD
- AI scoring (0–100), score breakdown, hot lead detection
- Lead lifecycle status transitions
- WhatsApp automation sequences (welcome, confirmations, reminders, follow-ups)
- Email/SMS notification support

### 13.2 Admin & operations features
- Admin authentication and admin-only access
- Admin logs & exports
- System settings management (`SystemSettings`)
- Feature toggles (enable/disable platform capabilities)
- System metrics (mock/real via model + endpoints)
- Security center (SecurityEvent dashboards)

### 13.3 Analytics & insights
- Dashboard KPI aggregation
- AI insights endpoints
- Streamlit analytics container

### 13.4 Monitoring & logging
- Prometheus metrics + Grafana dashboards
- ELK pipeline using Logstash

---

## 14) Suggested “Investor Technical Claims” (grounded)

The repository supports making claims like:

- **Real-time lead operations** via Socket.IO rooms (`user_${userId}`) and backend emits on lead create/update.
- **Closed-loop automation** with a cron scheduler (`node-cron`) + status-driven template selection in `RealEstateAutomation`.
- **Omnichannel notifications**: WhatsApp (WhatsApp Business API via Graph endpoint), email (Nodemailer), SMS (Twilio) using a single `NotificationService` abstraction.
- **AI-assisted lead qualification**: explainable lead scoring (0–100) with a 6-dimension weighted algorithm in `RealEstateLeadScorer` plus optional OpenAI-powered `aiService.js`.
- **Operational observability**: Prometheus metrics (`/metrics`) + Grafana dashboards + ELK pipeline (Logstash -> Elasticsearch -> Kibana).
- **Production-grade deployment topology**: Nginx reverse proxy + multi-container orchestration (backend, two Next.js frontends, Streamlit, monitoring stack).

---

## 15) Deep Technical Details (expanded)

### 15.1 Lead scoring algorithm (exact weights and scoring logic)

**File:** `backend/services/realEstateLeadScorer.js`

- **Weights** (normalized to score 0–100):
  - `budgetMatch: 20`
  - `timelineMatch: 15`
  - `engagementLevel: 25`
  - `sourceQuality: 10`
  - `responsiveness: 20`
  - `propertyMatch: 10`

- **Score rules** (summarized from code):
  - **Budget match (0–20):**
    - uses ratio between lead avg budget and mock city inventory average price
    - returns 20/15/10/5
  - **Timeline urgency (0–15):**
    - Immediate: 15
    - 1–3 months: 12
    - 3–6 months: 8
    - 6–12 months: 5
    - Exploring only: 2
  - **Engagement level (0–25):**
    - replied to initial AI message (+15)
    - message count buckets (+ up to 10)
    - asked questions (+10)
    - documents shared (+10)
    - (capped at 25)
  - **Source quality (0–10):**
    - MagicBricks/99acres = 10
    - Housing.com (housing_com) = 8
    - referral = 8
    - website organic = 7
    - social media = 5
    - email_campaign = 5
    - unknown/other = 2
  - **Responsiveness (0–20):**
    - uses first lead response timestamps from conversation history
    - <=5 min => 20, <=30 min => 15, <=60 min => 10, <=240 min => 5 else 0
  - **Property match (0–10):**
    - propertyType exists and not `Other`: +5
    - locality provided: +3
    - budget fields present: +2

- **Recommendation mapping** based on final score:
  - >=80: `HOT - Call immediately`
  - >=60: `WARM - Call within 1 hour`
  - >=40: `NEUTRAL - Call today`
  - >=20: `COLD - Email follow-up`
  - else: `DEAD - Ignore or drop`

### 15.2 Automation sequences: template schema, triggers, delays

**File:** `backend/services/realEstateAutomation.js`

Automation templates are loaded in `loadTemplates()` and have a consistent schema:
- `id`
- `trigger` (lead state/event)
- `delay` (e.g., `0`, `1h_before`, `24h`, `3d`, `30d`)
- `channel` (currently WhatsApp)
- `template` (message string with placeholders)
- `variables` (placeholder list)

Templates currently include:
- `new_lead_welcome` (trigger: `lead_created`, delay: 0)
- `property_options` (trigger: `lead_qualified`, delay: 0)
- `visit_confirmation` (trigger: `site_visit_scheduled`, delay: 0)
- `visit_reminder` (trigger: `site_visit_scheduled`, delay: `1h_before`)
- `post_visit_day1` (trigger: `site_view_completed`, delay: `24h`)
- `post_visit_day3` (trigger: `site_view_completed`, delay: `3d`)
- `dead_lead_reactivation_30d` (trigger: `lead_inactive`, delay: `30d`)
- `offer_closing` (trigger: `lead_ready_to_buy`, delay: 0)

**Scheduler behavior**:
- Runs every minute: `processDueFollowUps()`
  - selects leads where:
    - `nextFollowUpDue <= now`
    - `automationLevel != 'manual'`
    - `status not in ['deal_closed','deal_lost']`
- For each due lead:
  - `selectTemplate(lead)` based on status + send history
  - `renderTemplate(template, lead)` substitutes `{variables}`
  - sends via `notificationService.sendWhatsApp({ to, message })`
  - updates:
    - `activityLog` (pushes `automation_sent_<templateId>`)
    - `whatsappMessageCount`
    - `lastWhatsAppAt`
    - `nextFollowUpDue`

### 15.3 Notification service: WhatsApp Graph API + dev-safe behavior

**File:** `backend/services/notificationService.js`

Capabilities:
- `sendWhatsApp({ to, message, templateId?, variables? })`
- `sendEmail()` and `sendSMS()`

WhatsApp integration details:
- Development/demo mode:
  - if `WHATSAPP_ACCESS_TOKEN` or `WHATSAPP_PHONE_NUMBER_ID` is missing:
    - logs message to console with `[WhatsApp Demo]`
    - returns success with `{ mock: true }`
- Real mode:
  - Graph endpoint:
    - `POST https://graph.facebook.com/${WHATSAPP_API_VERSION}/${WHATSAPP_PHONE_NUMBER_ID}/messages`
  - Payload types:
    - `type: 'text'` for session messages
    - `type: 'template'` for pre-approved template messages

### 15.4 Redis integration: caching + session + rate limiting utilities

**File:** `backend/config/redis.js`

Implements:
- `cacheUtils.set/get/del/delByPattern/exists/setNX/incr/ttl`
- `sessionUtils.createSession/getSession/deleteSession/refreshSession`
- `rateLimitUtils.checkLimit()` backed by Redis INCR + EXPIRE

This enables production patterns:
- API caching (e.g., dashboard endpoints using `cacheMiddleware`)
- rate limiting store
- session-like state without DB load

### 15.5 Metrics and monitoring topology (Prometheus)

**File:** `monitoring/prometheus.yml`

Prometheus scrapes:
- backend: `backend:5000` at `/metrics`
- nginx: `nginx:80`
- frontend web: `frontend-web:3000`
- admin: `admin-frontend:3001`
- streamlit: `streamlit-dashboard:8501`

---

## 16) Code map (where to look)

Backend
- `backend/server.js`
- `backend/services/realEstateLeadScorer.js`
- `backend/services/realEstateAutomation.js`
- `backend/services/notificationService.js`
- `backend/services/aiService.js`
- `backend/routes/leads.js`
- `backend/routes/adminComprehensive.js`
- `backend/routes/webhooks.js`
- `backend/models/*`

Frontend
- `frontend-web/src/components/LeadsTable.tsx`
- `frontend-web/src/context/AuthContext.tsx`
- `frontend-web/src/lib/api.ts`

Infrastructure
- `docker-compose.yml`
- `docker-compose.production.yml`
- `nginx/nginx.conf`
- `monitoring/prometheus.yml`
- `monitoring/logstash/pipeline/`
- `monitoring/grafana/dashboards/`

---

## Appendix A — Suggested architecture diagram (text)

```
Browser/App
   |  HTTPS (REST)                WebSocket
   v                              (Socket.IO)
[ Frontend Web ]  <--------------> [ Backend API (Express + Socket.IO) ]
   |                                      |
   |                                      | MongoDB (Mongoose)
   |                                      v
   |                                  [ MongoDB ]
   |                                      |
   |                                      | Notifications
   v                                      v
[ Admin Frontend ] <---- HTTPS/REST ---- [ NotificationService ]
                                             |    |
                                             |    +--> WhatsApp Graph API
                                             +--> Email (Nodemailer)
                                             +--> SMS (Twilio)

Monitoring: Backend /metrics -> Prometheus -> Grafana
Logs: app logs -> Logstash -> Elasticsearch -> Kibana

Automation: Cron/Event scheduler in Backend -> queued follow-ups -> NotificationService
```

---

## Appendix B — Known deployment services (docker-compose.production.yml)

- `mongodb`
- `redis`
- `backend`
- `frontend-web`
- `admin-frontend`
- `streamlit-dashboard`
- `nginx`
- `prometheus`
- `grafana`
- `elasticsearch`, `logstash`, `kibana`
- `backup`

---

## Version / last updated

- **Last updated:** 2026-05-06
- **Doc purpose:** pitch + technical architecture reference

