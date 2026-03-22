# 🚀 Job Search Agent - Setup Complete!

Congratulations! Your job search agent application has been successfully created. This is a full-stack application designed to help you find international software developer positions with visa sponsorship.

## 📦 What's Been Created

```
agent-nihal-job/
├── backend/          ✅ Node.js + Express API
├── frontend/         ✅ React + Vite + TailwindCSS
├── go-scraper/       ✅ Go scraping service
├── docker-compose.yml ✅ Docker configuration
└── Documentation      ✅ Complete guides
```

## 🎯 Quick Start (3 Steps)

### Step 1: Install Dependencies

```bash
cd agent-nihal-job
npm run install:all
```

Or use the Makefile:
```bash
make install
```

### Step 2: Start MongoDB

**Option A - Using Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option B - Using installed MongoDB:**
```bash
mongod
```

### Step 3: Run the Application

```bash
npm run dev
```

This starts:
- ✅ Backend API: http://localhost:5000
- ✅ Frontend UI: http://localhost:5173
- ✅ Go Scraper: http://localhost:8080

## 🌟 First Time Setup

### 1. Configure Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your settings (defaults work for local development).

### 2. Seed Sample Data (Optional)

```bash
npm run seed
```

This adds 5 sample jobs to your database to test the application.

### 3. Open the Application

Navigate to: **http://localhost:5173**

## 🔍 Using the Application

### Search for Jobs

1. **Enter search criteria:**
   - Job title: "Software Developer MERN Stack"
   - Location: Select country (USA, Canada, UK, etc.)
   - Check "Visa Sponsorship Required"

2. **Click "Search Jobs"** to find positions

3. **Browse results:**
   - View job details
   - Click ❤️ to favorite
   - Click "Mark Applied" when you apply
   - Click "Apply" to visit job posting

### Dashboard Features

- **Total Jobs**: All jobs in database
- **With Visa Sponsorship**: Jobs offering visa support
- **Remote Positions**: Remote work opportunities
- **Favorites**: Your saved jobs
- **Applied**: Jobs you've applied to

## 🎨 Features Overview

### ✨ Core Features
- Multi-source job aggregation
- Visa sponsorship filtering
- Tech stack matching (MERN focus)
- Salary information
- Remote job filtering
- Favorite jobs tracking
- Application tracking
- Export to CSV/JSON

### 🔧 Technology Stack
- **Backend**: Node.js, Express, MongoDB
- **Frontend**: React 18, Vite, TailwindCSS
- **Scraper**: Go, Gin framework
- **Database**: MongoDB
- **Deployment**: Docker, Docker Compose

## 📚 Documentation

- **[README.md](README.md)** - Project overview
- **[QUICKSTART.md](QUICKSTART.md)** - Detailed setup guide
- **[API.md](API.md)** - API documentation
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Deployment options
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contributing guidelines

## 🔑 API Keys (Optional)

For more job results, get free API keys:

### Adzuna API (Recommended)
1. Sign up: https://developer.adzuna.com/
2. Get your App ID and API Key
3. Add to `backend/.env`:
   ```
   ADZUNA_APP_ID=your_app_id
   ADZUNA_API_KEY=your_api_key
   ```

### RapidAPI (Optional)
1. Sign up: https://rapidapi.com/
2. Browse job search APIs
3. Add key to `backend/.env`

## 🐳 Docker Deployment

Run everything with Docker:

```bash
docker-compose up -d
```

Stop services:
```bash
docker-compose down
```

## 🛠️ Available Commands

```bash
# Development
npm run dev              # Start all services
npm run backend:dev      # Start backend only
npm run frontend:dev     # Start frontend only
npm run go:dev          # Start Go scraper only

# Setup
npm run install:all     # Install all dependencies
npm run setup           # Complete setup with env files
npm run seed            # Add sample data

# Production
npm run build           # Build all projects
npm run start           # Start production servers

# Makefile commands
make install            # Install dependencies
make dev               # Run dev servers
make docker-up         # Start with Docker
make help              # Show all commands
```

## 🎓 Your Profile

The app is configured for:
- **Experience**: 6+ years
- **Tech Stack**: MERN (MongoDB, Express, React, Node.js)
- **Looking for**: Full-time positions with visa sponsorship
- **Target Countries**: USA, Canada, UK, Germany, Netherlands

Customize search parameters to match your preferences!

## 💡 Tips for Success

1. **Update your search regularly** - New jobs are added daily
2. **Use filters** - Narrow down to your preferences
3. **Check visa sponsorship** - Verify on company website
4. **Track applications** - Use the built-in tracker
5. **Export your list** - Save jobs for offline review

## 🚀 Next Steps

1. **Customize your search**
   - Edit search parameters
   - Add your preferred tech stack
   - Set target countries

2. **Get API keys**
   - Sign up for Adzuna (free tier)
   - Explore other job board APIs

3. **Start searching!**
   - Find your dream international job
   - Track applications
   - Export results

4. **Deploy (optional)**
   - Use Docker for easy deployment
   - See DEPLOYMENT.md for hosting options

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check port 5000 is available
- Verify .env file exists

### Frontend shows errors
- Ensure backend is running
- Check browser console
- Clear browser cache

### No jobs appearing
- Check backend logs
- Verify MongoDB connection
- Run `npm run seed` for sample data

### Go scraper issues
- Ensure port 8080 is available
- Check Go installation: `go version`
- View scraper logs

## 📞 Support

Having issues?
1. Check the documentation
2. Review error messages
3. Search existing GitHub issues
4. Open a new issue with details

## 🌍 Job Search Resources

### Visa Sponsorship Sites
- H1BGrader.com - H1B sponsor database
- MyVisaJobs.com - Visa sponsorship info
- Hiring Without Whiteboards - Developer-friendly companies

### Job Boards
- LinkedIn Jobs
- Indeed
- Glassdoor
- Stack Overflow Jobs
- RemoteOK
- WeWorkRemotely

## 🎉 You're All Set!

Your job search agent is ready to help you find your dream international position. Good luck with your job search!

---

**Need help?** Check the documentation or open an issue on GitHub.

**Want to contribute?** See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Happy job hunting! 🌟**
