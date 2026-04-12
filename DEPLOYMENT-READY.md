# 🚀 Deployment Ready Guide

## Prerequisites

Before deploying, ensure you have:

- ✅ Docker Desktop installed and running
- ✅ Docker Compose installed (comes with Docker Desktop)
- ✅ At least 4GB of free RAM
- ✅ Ports 3000, 3001, 5000, 8501, 27017 available

## Quick Start (Recommended)

### Windows

1. **Double-click `QUICK-START.bat`**
   - This will automatically build and start all services
   - Wait 15-20 seconds for services to initialize
   - Your browser will open automatically

2. **Access the applications:**
   - Frontend Web: http://localhost:3000
   - Admin Panel: http://localhost:3001
   - Streamlit Dashboard: http://localhost:8501
   - Backend API: http://localhost:5000

3. **To stop all services:**
   - Double-click `STOP-ALL.bat`
   - Or press Ctrl+C in the terminal and run `docker-compose down`

### Linux/Mac

```bash
# Start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Manual Setup (Development)

If you prefer to run services individually without Docker:

### 1. Install MongoDB

**Windows:**
- Download from https://www.mongodb.com/try/download/community
- Install and start MongoDB service
- Or use Docker: `docker run -d -p 27017:27017 --name mongodb mongo:6.0`

**Linux/Mac:**
```bash
# Using Docker (recommended)
docker run -d -p 27017:27017 --name mongodb mongo:6.0
```

### 2. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend will run on http://localhost:5000

### 3. Frontend Web Setup

```bash
cd frontend-web
npm install
npm run dev
```

Frontend will run on http://localhost:3000

### 4. Admin Frontend Setup

```bash
cd admin-frontend
npm install
npm run dev
```

Admin panel will run on http://localhost:3001

### 5. Streamlit Dashboard Setup

```bash
cd streamlit-dashboard
pip install -r requirements.txt
streamlit run app.py
```

Dashboard will run on http://localhost:8501

## Environment Configuration

### Backend (.env)

The backend `.env` file is already configured with default values:

```env
MONGO_URI=mongodb://admin:password@localhost:27017/ai-automation?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
```

### Frontend (.env)

Both frontend applications are configured to connect to the backend:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NODE_ENV=development
```

## Production Deployment

### Using Docker Compose (Recommended)

1. **Update environment variables for production:**

```bash
# Edit docker-compose.yml and update:
# - JWT_SECRET (use a strong random string)
# - MONGO_INITDB_ROOT_PASSWORD (use a strong password)
# - Set NODE_ENV=production
```

2. **Deploy:**

```bash
docker-compose up -d --build
```

3. **Configure reverse proxy (nginx/Apache) for SSL:**

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Cloud Deployment Options

#### AWS ECS/Fargate
- Use the provided Dockerfiles
- Push images to ECR
- Create ECS task definitions
- Deploy using Fargate

#### Google Cloud Run
```bash
gcloud run deploy frontend-web --source ./frontend-web
gcloud run deploy backend --source ./backend
```

#### Azure Container Instances
```bash
az container create --resource-group myResourceGroup \
  --name ai-automation --image myregistry.azurecr.io/ai-automation:latest
```

#### Heroku
```bash
heroku container:push web --app your-app-name
heroku container:release web --app your-app-name
```

## Health Checks

All services include health checks:

- Backend: http://localhost:5000/health
- Frontend: http://localhost:3000
- Admin: http://localhost:3001
- Streamlit: http://localhost:8501

## Troubleshooting

### Services won't start

1. **Check if ports are in use:**
```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Linux/Mac
lsof -i :3000
lsof -i :5000
```

2. **Check Docker logs:**
```bash
docker-compose logs backend
docker-compose logs frontend-web
```

3. **Restart Docker Desktop**

### MongoDB connection issues

1. **Check MongoDB is running:**
```bash
docker ps | grep mongodb
```

2. **Check connection string in backend/.env**

3. **Restart MongoDB container:**
```bash
docker-compose restart mongodb
```

### Frontend can't connect to backend

1. **Verify backend is running:**
```bash
curl http://localhost:5000/health
```

2. **Check NEXT_PUBLIC_API_BASE_URL in .env files**

3. **Clear Next.js cache:**
```bash
cd frontend-web
rm -rf .next
npm run dev
```

## Default Credentials

After first run, create an admin user:

```bash
cd backend
node create-admin.js
```

Or use the API:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123","name":"Admin User"}'
```

## Monitoring

### View all container logs:
```bash
docker-compose logs -f
```

### View specific service logs:
```bash
docker-compose logs -f backend
docker-compose logs -f frontend-web
```

### Check container status:
```bash
docker-compose ps
```

## Backup and Restore

### Backup MongoDB:
```bash
docker exec ai-automation-mongodb mongodump --out /backup
docker cp ai-automation-mongodb:/backup ./mongodb-backup
```

### Restore MongoDB:
```bash
docker cp ./mongodb-backup ai-automation-mongodb:/backup
docker exec ai-automation-mongodb mongorestore /backup
```

## Scaling

To scale services:

```bash
docker-compose up -d --scale backend=3
```

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Change MongoDB password
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Regular security updates
- [ ] Implement proper authentication
- [ ] Use environment-specific configs
- [ ] Enable logging and monitoring

## Support

For issues or questions:
- Check logs: `docker-compose logs -f`
- Review documentation in README.md
- Check TODO.md for known issues
- Create an issue on GitHub

## Next Steps

1. ✅ Start all services using QUICK-START.bat
2. ✅ Access the launcher at http://localhost:3000
3. ✅ Create an admin user
4. ✅ Explore the dashboards
5. ✅ Configure for production deployment

---

**Status:** ✅ Ready for Deployment

All services are configured and ready to run. Simply execute `QUICK-START.bat` to begin!
