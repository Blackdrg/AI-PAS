# 🚀 Getting Started - Quick Guide

## One-Click Deployment

### Step 1: Pre-Flight Check (Optional but Recommended)
Double-click: **`PRE-FLIGHT-CHECK.bat`**

This will verify:
- ✅ Docker is installed
- ✅ Docker is running
- ✅ Required ports are available

### Step 2: Start All Services
Double-click: **`QUICK-START.bat`**

This will:
1. Build all Docker containers
2. Start all services (Backend, Frontend, Admin, Database, Analytics)
3. Open your browser automatically

### Step 3: Access Your Applications

The launcher page will open automatically, or visit:
- **Main Dashboard:** http://localhost:3000
- **Admin Panel:** http://localhost:3001
- **Analytics:** http://localhost:8501
- **API:** http://localhost:5000

### Step 4: Stop Services When Done
Double-click: **`STOP-ALL.bat`**

---

## What's Included?

### 🌐 Frontend Web (Port 3000)
- User dashboard
- Lead management
- Real-time notifications
- AI insights

### ⚙️ Admin Panel (Port 3001)
- User management
- System monitoring
- Plan management
- Analytics overview

### 📊 Streamlit Dashboard (Port 8501)
- Interactive data visualization
- Real-time charts
- Custom analytics

### 🔌 Backend API (Port 5000)
- REST API endpoints
- WebSocket for real-time updates
- MongoDB database
- Authentication & authorization

---

## First Time Setup

After starting the services, create an admin account:

1. Visit http://localhost:3000
2. Click "Sign Up"
3. Create your account
4. Login and explore!

Or use the API:
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@example.com\",\"password\":\"admin123\",\"name\":\"Admin User\"}"
```

---

## Troubleshooting

### Docker not running?
1. Open Docker Desktop
2. Wait for it to start
3. Run QUICK-START.bat again

### Ports already in use?
1. Run STOP-ALL.bat
2. Close any applications using ports 3000, 3001, 5000, 8501, 27017
3. Run QUICK-START.bat again

### Services not responding?
1. Wait 30 seconds for services to fully start
2. Check logs: `docker-compose logs -f`
3. Restart: Run STOP-ALL.bat, then QUICK-START.bat

---

## Need More Help?

- 📖 Read **DEPLOYMENT-READY.md** for detailed documentation
- 📋 Check **README.md** for full project information
- 🐛 View logs: `docker-compose logs -f`

---

**Status:** ✅ Ready to Deploy!

Just run **QUICK-START.bat** and you're good to go! 🎉
