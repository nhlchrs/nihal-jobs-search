# Deployment Guide

This guide covers different deployment options for the Job Search Agent application.

## Deployment Options

### 1. Docker Deployment (Recommended)

The easiest way to deploy the entire application.

#### Prerequisites
- Docker and Docker Compose installed

#### Steps

1. **Build and start all services:**
```bash
docker-compose up -d
```

2. **Access the application:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Go Scraper: http://localhost:8080
- MongoDB: localhost:27017

3. **View logs:**
```bash
docker-compose logs -f
```

4. **Stop services:**
```bash
docker-compose down
```

5. **Stop and remove volumes:**
```bash
docker-compose down -v
```

### 2. Cloud Deployment

#### Heroku

**Backend:**
```bash
cd backend
heroku create your-app-name-backend
heroku addons:create mongolab:sandbox
git push heroku main
```

**Frontend:**
```bash
cd frontend
npm run build
# Deploy dist/ folder to Netlify, Vercel, or similar
```

#### AWS

**Option 1: EC2**
1. Launch EC2 instance (Ubuntu)
2. Install Docker and Docker Compose
3. Clone repository
4. Run `docker-compose up -d`
5. Configure security groups (ports 80, 443, 5000, 8080)

**Option 2: ECS (Elastic Container Service)**
1. Create ECR repositories for each service
2. Build and push Docker images
3. Create ECS cluster and task definitions
4. Deploy services

#### Google Cloud Platform

**Cloud Run:**
```bash
# Backend
gcloud run deploy jobsearch-backend \
  --source ./backend \
  --region us-central1

# Frontend
gcloud run deploy jobsearch-frontend \
  --source ./frontend \
  --region us-central1

# Go Scraper
gcloud run deploy jobsearch-scraper \
  --source ./go-scraper \
  --region us-central1
```

#### DigitalOcean

**App Platform:**
1. Connect your repository
2. Configure build commands:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm run build`
   - Go: `cd go-scraper && go build`
3. Set environment variables
4. Deploy

### 3. VPS Deployment (Manual)

#### Ubuntu Server Setup

1. **Update system:**
```bash
sudo apt update && sudo apt upgrade -y
```

2. **Install Node.js:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

3. **Install Go:**
```bash
wget https://go.dev/dl/go1.21.0.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.0.linux-amd64.tar.gz
export PATH=$PATH:/usr/local/go/bin
```

4. **Install MongoDB:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

5. **Clone and setup:**
```bash
git clone <your-repo-url>
cd agent-nihal-job
```

6. **Install PM2 (Process Manager):**
```bash
sudo npm install -g pm2
```

7. **Start services:**
```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with production values
pm2 start src/index.js --name jobsearch-backend

# Go Scraper
cd ../go-scraper
go build -o scraper main.go
pm2 start ./scraper --name jobsearch-scraper

# Frontend (build and serve)
cd ../frontend
npm install
npm run build
pm2 serve dist 5173 --name jobsearch-frontend
```

8. **Save PM2 configuration:**
```bash
pm2 save
pm2 startup
```

9. **Setup Nginx reverse proxy:**
```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/jobsearch
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/jobsearch /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

10. **Setup SSL with Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Environment Variables (Production)

Create a `.env` file for production:

```bash
# Backend .env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobsearch

# API Keys
ADZUNA_APP_ID=your_production_app_id
ADZUNA_API_KEY=your_production_api_key
RAPIDAPI_KEY=your_production_key

# Security
CORS_ORIGIN=https://your-domain.com

# Go Scraper
GO_SCRAPER_URL=http://localhost:8080
```

## Database Backup

### Automated MongoDB Backup

Create a backup script:

```bash
#!/bin/bash
# backup-mongodb.sh

BACKUP_DIR="/home/backups/mongodb"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

mongodump --out $BACKUP_DIR/$DATE

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

Add to crontab:
```bash
crontab -e
# Add: 0 2 * * * /path/to/backup-mongodb.sh
```

## Monitoring

### PM2 Monitoring

```bash
pm2 monit
pm2 logs
pm2 status
```

### Setup PM2 Web Dashboard

```bash
pm2 install pm2-server-monit
```

## Security Checklist

- [ ] Change default MongoDB credentials
- [ ] Setup firewall (UFW)
- [ ] Enable SSL/TLS
- [ ] Setup rate limiting
- [ ] Configure CORS properly
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable MongoDB authentication
- [ ] Regular backups
- [ ] Monitor logs

## Performance Optimization

1. **Enable Compression:**
   - Already configured in Express backend

2. **Database Indexing:**
   - Indexes are defined in Job model

3. **Caching:**
   - Consider adding Redis for caching job results

4. **CDN:**
   - Use CDN for frontend static assets

5. **Load Balancing:**
   - Use Nginx or AWS Load Balancer for multiple instances

## Scaling

### Horizontal Scaling

1. **Backend:** Deploy multiple instances behind load balancer
2. **Database:** Use MongoDB Atlas for automatic scaling
3. **Go Scraper:** Run multiple instances for different regions

### Vertical Scaling

- Upgrade server resources (CPU, RAM)
- Optimize database queries
- Add read replicas for MongoDB

## Troubleshooting

### Application not starting
```bash
pm2 logs
journalctl -u nginx -f
```

### Database connection issues
```bash
sudo systemctl status mongod
mongo --eval "db.adminCommand('ping')"
```

### High memory usage
```bash
pm2 status
top
htop
```

## Cost Optimization

- Use free tiers: MongoDB Atlas, Heroku, Vercel
- Implement caching to reduce API calls
- Use serverless functions for Go scraper
- Optimize Docker images (multi-stage builds)

## Useful Commands

```bash
# Check application status
pm2 list

# Restart services
pm2 restart all

# View logs
pm2 logs --lines 100

# Monitor resources
pm2 monit

# Update application
git pull
cd backend && npm install
cd ../frontend && npm install && npm run build
pm2 restart all
```

---

**For support, open an issue on GitHub or contact the maintainer.**
