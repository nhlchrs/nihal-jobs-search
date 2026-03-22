# Job Search Agent - Visa Sponsorship Finder

A powerful job search application to find software developer positions with visa sponsorship opportunities worldwide.

## 🚀 Features

- **Multi-Source Aggregation**: Searches across multiple job boards and platforms
- **Visa Sponsorship Filter**: Automatically filters for positions offering visa sponsorship
- **Real-time Updates**: Go-powered scraper for fast data collection
- **Smart Filtering**: Filter by location, salary, experience level, and tech stack
- **MERN Stack Focus**: Prioritizes MERN stack and full-stack developer roles
- **Export Options**: Save job listings to CSV or JSON

## 🏗️ Tech Stack

- **Backend**: Node.js + Express + MongoDB
- **Frontend**: React + Vite + TailwindCSS
- **Scraper**: Go (high-performance web scraping)
- **Database**: MongoDB
- **API Integration**: LinkedIn, Indeed, Glassdoor, RemoteOK, WeWorkRemotely

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Go 1.21+
- MongoDB 6.0+
- Docker & Docker Compose (optional)

## 🛠️ Installation

### Option 1: Docker (Recommended)

```bash
docker-compose up -d
```

### Option 2: Manual Setup

1. **Start MongoDB**
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

2. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

4. **Go Scraper Service**
```bash
cd go-scraper
go mod download
go run main.go
```

## 🔧 Configuration

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobsearch
NODE_ENV=development

# API Keys (Optional but recommended)
LINKEDIN_API_KEY=your_key_here
GITHUB_JOBS_TOKEN=your_token_here

# Go Scraper URL
GO_SCRAPER_URL=http://localhost:8080
```

## 🎯 Usage

1. Open the application at `http://localhost:5173`
2. Enter your search criteria:
   - Job title (default: "Software Developer")
   - Preferred countries/locations
   - Minimum salary expectations
   - Tech stack requirements
3. Click "Search Jobs" to start aggregating results
4. Filter and sort results
5. Save interesting positions
6. Export your list

## 📁 Project Structure

```
agent-nihal-job/
├── backend/              # Node.js Express API
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # MongoDB schemas
│   │   ├── services/     # Business logic
│   │   ├── routes/       # API routes
│   │   └── utils/        # Helper functions
│   └── package.json
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API calls
│   │   ├── hooks/        # Custom hooks
│   │   └── App.jsx
│   └── package.json
├── go-scraper/           # Go scraping service
│   ├── scraper/          # Scraper implementations
│   ├── models/           # Data structures
│   └── main.go
└── docker-compose.yml    # Docker configuration
```

## 🌍 Supported Job Boards

- LinkedIn Jobs
- Indeed
- Glassdoor
- Stack Overflow Jobs
- GitHub Jobs
- RemoteOK
- WeWorkRemotely
- AngelList
- Wellfound
- H1BGrader (Visa sponsorship data)

## 🔐 API Endpoints

- `GET /api/jobs` - Get all jobs
- `POST /api/jobs/search` - Search jobs with filters
- `GET /api/jobs/:id` - Get specific job details
- `POST /api/jobs/save` - Save a job to favorites
- `GET /api/stats` - Get search statistics
- `POST /api/scrape/trigger` - Trigger new scraping job

## 📊 Features Roadmap

- [x] Multi-source job aggregation
- [x] Visa sponsorship filtering
- [x] Real-time search
- [ ] Email alerts for new matching jobs
- [ ] Resume matching score
- [ ] Application tracking
- [ ] Interview preparation resources
- [ ] Salary negotiation insights

## 🤝 Contributing

Feel free to fork and submit pull requests!

## 📄 License

MIT License

## 💡 Tips for Job Search Success

1. **Update your profile**: Keep LinkedIn and other profiles current
2. **Tailor applications**: Customize your resume for each position
3. **Network**: Connect with recruiters and employees at target companies
4. **Research visa processes**: Understand H1B, L1, O1, or other visa options
5. **Highlight international experience**: Emphasize cultural adaptability
6. **Consider relocation packages**: Some companies offer relocation assistance

## 🆘 Support

For issues or questions, please open a GitHub issue or contact the maintainer.

---

**Good luck with your international job search! 🌎**
