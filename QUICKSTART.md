# Quick Start Guide

This guide will help you get the Job Search Agent application up and running quickly.

## Prerequisites

Make sure you have installed:
- **Node.js 18+** - [Download](https://nodejs.org/)
- **MongoDB 6.0+** - [Download](https://www.mongodb.com/try/download/community)
- **Go 1.21+** - [Download](https://go.dev/dl/)
- **Git** - [Download](https://git-scm.com/)

## Installation Steps

### 1. Clone or Navigate to the Project

```bash
cd agent-nihal-job
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration (use default values for local development).

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Install Go Dependencies

```bash
cd ../go-scraper
go mod download
```

## Running the Application

You have two options:

### Option A: Run Everything with One Command (Recommended)

From the root directory:

```bash
npm install
npm run dev
```

This will start:
- Backend API on `http://localhost:5000`
- Frontend UI on `http://localhost:5173`
- Go Scraper on `http://localhost:8080`

### Option B: Run Services Individually

**Terminal 1 - Start MongoDB:**
```bash
# If MongoDB is not running as a service
mongod
```

**Terminal 2 - Start Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Start Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 4 - Start Go Scraper:**
```bash
cd go-scraper
go run main.go
```

## Using the Application

1. Open your browser and go to: `http://localhost:5173`

2. **Search for Jobs:**
   - Enter job title (default: "Software Developer MERN Stack")
   - Select country (default: USA)
   - Check "Visa Sponsorship Required" if needed
   - Click "Search Jobs"

3. **View Results:**
   - Browse through the job listings
   - Click the heart icon to favorite jobs
   - Click "Mark Applied" when you apply
   - Click "Apply" to go to the job posting

4. **Use Filters:**
   - Filter by visa sponsorship
   - Filter for remote jobs only

## Default User Profile

The app is pre-configured for a MERN stack developer with:
- 6+ years of experience
- Tech stack: JavaScript, React, Node.js, Express, MongoDB
- Looking for: Full-time positions with visa sponsorship
- Preferred countries: USA, Canada, UK, Germany, Netherlands

You can customize this in the search parameters.

## API Keys (Optional but Recommended)

For better job results, get API keys from:

1. **Adzuna** (Free tier available):
   - Sign up at: https://developer.adzuna.com/
   - Add to `.env`:
     ```
     ADZUNA_APP_ID=your_app_id
     ADZUNA_API_KEY=your_api_key
     ```

2. **RapidAPI** (Optional):
   - Sign up at: https://rapidapi.com/
   - Browse job search APIs
   - Add to `.env`:
     ```
     RAPIDAPI_KEY=your_key
     ```

## Troubleshooting

### Backend won't start
- Make sure MongoDB is running: `mongod --version`
- Check if port 5000 is available: `netstat -an | findstr 5000`
- Verify `.env` file exists in backend directory

### Frontend shows connection errors
- Ensure backend is running on port 5000
- Check browser console for errors
- Verify API URL in frontend/.env

### Go scraper not working
- Check if port 8080 is available
- Run `go version` to verify Go installation
- Check go-scraper logs for errors

### No jobs appearing
- The app uses sample data initially
- Add API keys for real job data
- Check backend logs for API errors

## Next Steps

1. **Customize Your Profile:**
   - Edit search parameters
   - Add your preferred tech stack
   - Set salary expectations

2. **Get API Keys:**
   - Sign up for Adzuna
   - Explore other job board APIs

3. **Export Your Results:**
   - Save jobs to favorites
   - Export to CSV for tracking

4. **Deploy to Production:**
   - See DEPLOYMENT.md for hosting options
   - Consider using Docker: `docker-compose up`

## Support

If you encounter any issues:
1. Check the logs in backend/logs/
2. Review the error messages in the browser console
3. Make sure all prerequisites are installed
4. Try restarting all services

## Additional Resources

- [MongoDB Installation](https://docs.mongodb.com/manual/installation/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [Go Documentation](https://go.dev/doc/)
- [React Documentation](https://react.dev/)

**You're all set! Happy job hunting! 🚀**
