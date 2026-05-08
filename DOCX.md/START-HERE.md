# 🚀 Quick Start Guide

## Choose Your Launch Method

### Option 1: Local Development (Recommended for Quick Start)

**Best for:** Fast startup, development, debugging

1. **Run:** Double-click `START-LOCAL.bat`
2. **Wait:** 30-60 seconds for services to initialize
3. **Access:** Browser opens automatically to launcher page

**Requirements:**
- Node.js 18+ installed
- Python 3.9+ installed (for Streamlit)
- Docker Desktop (for MongoDB only)

---

### Option 2: Full Docker Deployment

**Best for:** Production-like environment, isolated containers

1. **Pre-check:** Double-click `PRE-FLIGHT-CHECK.bat` (optional)
2. **Run:** Double-click `QUICK-START.bat`
3. **Wait:** 2-5 minutes for Docker build and startup
4. **Access:** Browser opens automatically

**Requirements:**
- Docker Desktop installed and running

---

## 📍 Access Points

Once started, access your applications:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend Web** | http://localhost:3000 | Main user dashboard |
| **Admin Panel** | http://localhost:3001 | Administrative interface |
| **Streamlit Dashboard** | http://localhost:8501 | Analytics & visualization |
| **Backend API** | http://localhost:5000 | REST API endpoints |
| **Launcher Page** | Open `launcher.html` | Quick access to all services |

---

## 🛑 Stopping Services

### Local Development:
- Close each command window individually
- Or run: `docker-compose down` (stops MongoDB)

### Docker Deployment:
- Double-click `STOP-ALL.bat`
- Or run: `docker-compose down`

---

## 🔧 Troubleshooting

### Services won't start?

1. **Check ports are free:**
   - Required ports: 3000, 3001, 5000, 8501, 27017
   - Close any applications using these ports

2. **For Local Development:**
   - Ensure Node.js is installed: `node --version`
   - Ensure Python is installed: `python --version`
   - Install dependencies manually if needed

3. **For Docker:**
   - Ensure Docker Desktop is running
   - Run `PRE-FLIGHT-CHECK.bat` to diagnose issues

### MongoDB connection issues?

```bash
# Check if MongoDB is running
docker ps | findstr mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### Frontend can't connect to backend?

1. Wait 30 seconds for backend to fully start
2. Check backend is running: http://localhost:5000/health
3. Check .env files have correct API URLs

---

## 📦 What's Included?

### Backend (Node.js/Express)
- REST API with authentication
- Real-time WebSocket support
- MongoDB database integration
- AI insights and analytics

### Frontend Web (Next.js)
- User dashboard
- Lead management
- Real-time notifications
- Responsive design

### Admin Frontend (Next.js)
- User management
- System monitoring
- Plan management
- Analytics overview

### Streamlit Dashboard
- Interactive data visualization
- Real-time charts
- Custom analytics

---

## 🎯 Next Steps

1. ✅ Start the services using one of the methods above
2. ✅ Create an admin account at http://localhost:3000/signup
3. ✅ Login and explore the dashboard
4. ✅ Check the admin panel at http://localhost:3001
5. ✅ View analytics at http://localhost:8501

---

## 📚 Additional Documentation

- **DEPLOYMENT-READY.md** - Detailed deployment guide
- **README.md** - Full project documentation
- **GETTING-STARTED.md** - Quick start instructions

---

## ✅ Project Status

**Status:** ✅ Ready for Deployment

All services are configured and ready to run!

---

**Need Help?**
- Check logs in the command windows
- Review error messages
- Ensure all prerequisites are installed
