# API Documentation - AI-Powered Automation Platform

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

---

## Dashboard Endpoints

### Get Dashboard Stats
```http
GET /api/dashboard/stats
Authorization: Bearer <token>
```

Response:
```json
{
  "totalLeads": 150,
  "activeConversations": 45,
  "conversionRate": 23.5,
  "totalRevenue": 125000
}
```

### Get Activity Feed
```http
GET /api/dashboard/activity
Authorization: Bearer <token>
```

---

## Lead Management

### Get All Leads
```http
GET /api/leads?status=new&source=website&sortBy=score&order=desc
Authorization: Bearer <token>
```

### Get Lead Stats
```http
GET /api/leads/stats
Authorization: Bearer <token>
```

### Get Single Lead
```http
GET /api/leads/:id
Authorization: Bearer <token>
```

### Create Lead
```http
POST /api/leads
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@company.com",
  "phone": "+1-555-0123",
  "company": "Tech Corp",
  "source": "website",
  "value": 5000,
  "notes": "Interested in enterprise plan"
}
```

### Update Lead
```http
PUT /api/leads/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "converted",
  "value": 7500
}
```

### Delete Lead
```http
DELETE /api/leads/:id
Authorization: Bearer <token>
```

---

## Conversation Management

### Get All Conversations
```http
GET /api/conversations
Authorization: Bearer <token>
```

### Get Single Conversation
```http
GET /api/conversations/:id
Authorization: Bearer <token>
```

### Create Conversation
```http
POST /api/conversations
Authorization: Bearer <token>
Content-Type: application/json

{
  "leadId": "lead_id_here",
  "platform": "web",
  "messages": [
    {
      "sender": "user",
      "content": "Hello, I need help"
    }
  ]
}
```

### Add Message to Conversation
```http
POST /api/conversations/:id/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "sender": "bot",
  "content": "How can I help you today?"
}
```

### Update Conversation
```http
PUT /api/conversations/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "resolved",
  "sentiment": "positive"
}
```

### Delete Conversation
```http
DELETE /api/conversations/:id
Authorization: Bearer <token>
```

---

## AI Insights

### Get AI-Generated Insights
```http
GET /api/insights
Authorization: Bearer <token>
```

Response:
```json
[
  {
    "id": "ai-123",
    "type": "opportunity",
    "message": "Your lead conversion rate increased by 15% this month",
    "timestamp": "2024-01-15T10:30:00Z"
  }
]
```

---

## Notifications

### Get All Notifications
```http
GET /api/notifications
Authorization: Bearer <token>
```

### Mark as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer <token>
```

### Delete Notification
```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

---

## Plans Management

### Get All Plans
```http
GET /api/plans
```

### Get Single Plan
```http
GET /api/plans/:id
```

### Create Plan (Admin Only)
```http
POST /api/plans
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Enterprise",
  "price": 299,
  "features": ["Unlimited leads", "AI insights", "Priority support"]
}
```

---

## Admin Endpoints

### Get All Users (Admin Only)
```http
GET /api/admin/users
Authorization: Bearer <admin_token>
```

### Get System Overview (Admin Only)
```http
GET /api/admin/system
Authorization: Bearer <admin_token>
```

### Update User (Admin Only)
```http
PUT /api/admin/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "role": "admin",
  "status": "active"
}
```

---

## Real-Time Events (Socket.io)

### Connect to Socket
```javascript
const socket = io('http://localhost:5000');
```

### Events to Listen For
- `dashboard_update` - Dashboard data changes
- `new_lead` - New lead created
- `lead_updated` - Lead status changed
- `new_message` - New conversation message
- `anomaly_alert` - Security anomaly detected
- `notification` - New notification

### Example Usage
```javascript
socket.on('new_lead', (lead) => {
  console.log('New lead:', lead);
});

socket.on('dashboard_update', (data) => {
  console.log('Dashboard updated:', data);
});
```

---

## Error Responses

All endpoints return standard error responses:

```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## Rate Limiting

- Auth endpoints: 5 requests per 15 minutes
- Dashboard endpoints: 100 requests per 15 minutes
- API endpoints: 100 requests per 15 minutes

---

## Features Summary

✓ **Authentication & Authorization** - JWT-based auth with role-based access
✓ **Lead Management** - Full CRUD with AI scoring
✓ **Conversation Tracking** - Multi-platform chat management
✓ **AI Insights** - OpenAI-powered business analytics
✓ **Real-time Updates** - Socket.io for live data
✓ **Notifications** - In-app notification system
✓ **Admin Panel** - User and system management
✓ **Security** - Rate limiting, helmet, CORS
✓ **Performance** - Caching, metrics, monitoring
✓ **Plans Management** - Subscription plan handling
