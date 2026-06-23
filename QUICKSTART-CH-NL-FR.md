# Quick Start Guide - Switzerland, Netherlands & France Job Search

## 🚀 Setup Steps

### 1️⃣ Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2️⃣ Get API Keys (Free)

#### Adzuna API (Required)
1. Visit: https://developer.adzuna.com/
2. Click "Sign Up"
3. Create free account
4. Get your **APP_ID** and **API_KEY**
5. Add to `.env` file

#### The Muse API (Optional)
1. Visit: https://www.themuse.com/api/documentation
2. Request API access
3. Add to `.env` file

### 3️⃣ Configure Environment

Copy and configure `.env` in backend folder:

```bash
cp .env.example .env
```

Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/jobsearch
ADZUNA_APP_ID=your_id_here
ADZUNA_API_KEY=your_key_here
TARGET_COUNTRIES=Switzerland,Netherlands,France
```

### 4️⃣ Start MongoDB

**Windows:**
```bash
mongod
```

**Or use Docker:**
```bash
docker run -d -p 27017:27017 mongo
```

### 5️⃣ Start Backend Server

```bash
cd backend
npm run dev
```

Server runs on: `http://localhost:5000`

### 6️⃣ Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 📱 API Usage Examples

### Search in All Three Countries (Default)

**Endpoint:** `POST http://localhost:5000/api/jobs/search`

**Request:**
```json
{
  "query": "React Developer",
  "location": ["Switzerland", "Netherlands", "France"],
  "visaSponsorshipRequired": true,
  "maxResults": 50
}
```

**Response:**
```json
{
  "searchedLocations": ["Switzerland", "Netherlands", "France"],
  "searchMode": "Targeted (CH, NL, FR)",
  "totalFound": 245,
  "uniqueJobs": 210,
  "afterFilters": 185,
  "saved": 185,
  "jobs": [
    {
      "title": "React Developer",
      "company": "Zurich Tech",
      "location": {
        "country": "Switzerland",
        "city": "Zurich",
        "isRemote": false
      },
      "salary": {
        "min": 150000,
        "max": 180000,
        "currency": "CHF"
      },
      "visaSponsorship": {
        "available": true,
        "visaTypes": ["Residence Permit B"],
        "note": "Visa sponsorship available in Switzerland"
      }
    }
    // ... more jobs
  ],
  "jobPortals": {
    "Switzerland": [
      { "name": "Jobs.ch", "url": "https://www.jobs.ch", ... },
      { "name": "LinkedIn.ch", "url": "...", ... }
    ],
    "Netherlands": [...],
    "France": [...]
  }
}
```

### Search Only Switzerland

```json
{
  "query": "MERN Stack Developer",
  "location": "Switzerland",
  "visaSponsorshipRequired": true
}
```

### Search Only Netherlands

```json
{
  "query": "Full Stack Developer",
  "location": "Netherlands",
  "visaSponsorshipRequired": false
}
```

### Search Only France

```json
{
  "query": "JavaScript Developer",
  "location": "France",
  "visaSponsorshipRequired": true
}
```

---

## 🌍 Key Features for These Countries

### ✅ Automatic Features
- **Visa Sponsorship Detection**: Finds jobs offering sponsorship
- **Country-Specific Currencies**: CHF for Switzerland, EUR for Netherlands & France
- **Local Visa Types**: 
  - Switzerland: Residence Permit B, Permit L
  - Netherlands: Work Permit, EU Blue Card
  - France: Work Permit, EU Blue Card
- **Deduplication**: Removes duplicate jobs across sources
- **Tech Stack Extraction**: Automatically identifies required skills
- **Job Portals**: Lists country-specific job boards

### 📊 Data You Get
```json
{
  "title": "Job Title",
  "company": "Company Name",
  "location": {
    "country": "Switzerland",
    "city": "Zurich",
    "isRemote": true/false
  },
  "description": "Full job description",
  "techStack": ["JavaScript", "React", "Node.js"],
  "salary": {
    "min": 150000,
    "max": 180000,
    "currency": "CHF"
  },
  "visaSponsorship": {
    "available": true,
    "visaTypes": ["Residence Permit B"],
    "note": "Details about visa"
  },
  "applicationUrl": "Direct link to apply",
  "postedDate": "2026-06-23",
  "source": "adzuna" // or remoteok, remotive, arbeitnow, themuse
}
```

---

## 🔍 Sources Included

| Source | Coverage | Special Notes |
|--------|----------|---------------|
| **Adzuna** | CH, NL, FR | Primary source - Country-specific |
| **RemoteOK** | Remote | Global remote jobs |
| **Remotive** | Remote | European remote focus |
| **ArbeitNow** | CH, NL, DE, AT | German-speaking regions |
| **The Muse** | Global | Quality companies |

---

## 🐳 Docker Setup (Optional)

**Start everything with Docker Compose:**

```bash
cd agent-nihal-job
docker-compose up
```

**What it starts:**
- MongoDB database
- Backend API (port 5000)
- Frontend app (port 5173)
- Nginx reverse proxy

---

## ⚙️ Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB
mongod
```

### API Key Issues
- Verify ADZUNA_APP_ID and ADZUNA_API_KEY in `.env`
- Check at: https://developer.adzuna.com/ dashboard
- Keys are case-sensitive

### Frontend can't connect to Backend
- Check backend is running on port 5000
- Verify CORS settings in `.env`
- Try: `CORS_ORIGIN=http://localhost:5173`

### No Results Found
- Check your search query
- Verify internet connection
- Check API rate limits (100/900s default)
- Adzuna might need 24h to activate new keys

---

## 📱 Frontend Features

- **Search Bar**: Search by job title/skills
- **Country Filter**: Select Switzerland, Netherlands, France
- **Visa Filter**: Show only visa-sponsored jobs
- **Results Dashboard**: View aggregated jobs
- **Salary Info**: Compare salaries across countries
- **Direct Links**: Apply directly from results

---

## 💾 Database Schema

Jobs stored in MongoDB with:
```javascript
{
  title: String,
  company: String,
  location: {
    country: String,
    city: String,
    isRemote: Boolean
  },
  description: String,
  techStack: [String],
  salary: {
    min: Number,
    max: Number,
    currency: String
  },
  visaSponsorship: {
    available: Boolean,
    visaTypes: [String],
    note: String
  },
  source: String,
  sourceId: String,
  applicationUrl: String,
  postedDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔗 Useful Links

### Job Portals
- **Switzerland**: https://www.jobs.ch
- **Netherlands**: https://www.indeed.nl
- **France**: https://www.linkedin.com/jobs/search/?location=France

### Government Resources
- **Switzerland**: https://www.seco.admin.ch/ (Work permits)
- **Netherlands**: https://www.ind.nl/ (Immigration)
- **France**: https://www.pole-emploi.fr/ (National employment)

### API Docs
- **Adzuna**: https://developer.adzuna.com/
- **The Muse**: https://www.themuse.com/api/documentation

---

## 📊 Expected Results

### Switzerland
- 40-80 jobs per search
- Salary: CHF 120,000 - 200,000/year
- Tech hubs: Zurich, Bern, Basel

### Netherlands
- 60-120 jobs per search
- Salary: EUR 60,000 - 95,000/year
- Tech hubs: Amsterdam, Rotterdam, Utrecht

### France
- 50-100 jobs per search
- Salary: EUR 55,000 - 90,000/year
- Tech hubs: Paris, Bordeaux, Lyon

---

## ✨ Next Steps

1. ✅ Setup backend & frontend
2. ✅ Get Adzuna API key
3. ✅ Configure `.env`
4. ✅ Run servers
5. 🔍 Search for jobs!
6. 📊 View results & salary info
7. 🔗 Click direct application links

---

**Happy Job Hunting! 🎯**

*Last Updated: June 2026*
*Focus Countries: Switzerland 🇨🇭 | Netherlands 🇳🇱 | France 🇫🇷*
