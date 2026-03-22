# API Documentation

Complete API reference for the Job Search Agent backend.

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

Currently, the API does not require authentication. Future versions may implement JWT-based auth.

## Endpoints

### Health Check

#### GET `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-23T10:30:00.000Z",
  "uptime": 3600
}
```

---

### Job Search

#### POST `/jobs/search`

Search for jobs across multiple sources.

**Request Body:**
```json
{
  "query": "Software Developer MERN Stack",
  "location": "USA",
  "visaSponsorshipRequired": true,
  "maxResults": 50
}
```

**Parameters:**
- `query` (string, required): Job title or keywords
- `location` (string, optional): Country or location
- `visaSponsorshipRequired` (boolean, optional): Filter for visa sponsorship
- `maxResults` (integer, optional): Maximum number of results (default: 50)

**Response:**
```json
{
  "success": true,
  "totalFound": 45,
  "jobs": [...],
  "sources": [
    {
      "name": "adzuna",
      "count": 15,
      "error": null
    },
    {
      "name": "remoteok",
      "count": 20,
      "error": null
    }
  ]
}
```

---

### Get Jobs

#### GET `/jobs`

Retrieve jobs with filtering and pagination.

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Results per page (default: 20, max: 100)
- `sort` (string): Sort field (default: "-postedDate")
  - Options: "postedDate", "-postedDate", "matchScore", "-matchScore"
- `visaSponsorship` (boolean): Filter by visa sponsorship
- `country` (string): Filter by country
- `techStack` (string): Comma-separated tech stack (e.g., "React,Node.js")
- `minSalary` (integer): Minimum salary filter
- `isRemote` (boolean): Filter for remote jobs
- `experienceLevel` (string): entry, mid, senior, lead, principal

**Example Request:**
```
GET /jobs?page=1&limit=20&visaSponsorship=true&country=USA&techStack=React,Node.js
```

**Response:**
```json
{
  "success": true,
  "jobs": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "title": "Senior Full Stack Developer",
      "company": "Tech Corp",
      "location": {
        "country": "USA",
        "city": "San Francisco",
        "state": "CA",
        "isRemote": false
      },
      "description": "We are looking for...",
      "requirements": ["6+ years experience", "React", "Node.js"],
      "techStack": ["JavaScript", "React", "Node.js", "MongoDB"],
      "visaSponsorship": {
        "available": true,
        "visaTypes": ["H1B", "L1"],
        "note": "Sponsorship available"
      },
      "salary": {
        "min": 120000,
        "max": 180000,
        "currency": "USD",
        "period": "yearly"
      },
      "applicationUrl": "https://...",
      "source": "linkedin",
      "postedDate": "2026-03-20T10:00:00.000Z",
      "matchScore": 85
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

### Get Job by ID

#### GET `/jobs/:id`

Get detailed information about a specific job.

**Response:**
```json
{
  "success": true,
  "job": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Senior Full Stack Developer",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Job not found"
}
```

---

### Toggle Favorite

#### PUT `/jobs/:id/favorite`

Toggle favorite status for a job.

**Response:**
```json
{
  "success": true,
  "job": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "isFavorite": true,
    ...
  }
}
```

---

### Mark as Applied

#### PUT `/jobs/:id/apply`

Mark a job as applied.

**Request Body:**
```json
{
  "notes": "Applied via company website with cover letter"
}
```

**Response:**
```json
{
  "success": true,
  "job": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "isApplied": true,
    "applicationDate": "2026-03-23T10:00:00.000Z",
    "status": "applied",
    "notes": "Applied via company website with cover letter",
    ...
  }
}
```

---

### Get Statistics

#### GET `/jobs/stats`

Get aggregated statistics about jobs in the database.

**Response:**
```json
{
  "success": true,
  "stats": {
    "total": 500,
    "withVisa": 350,
    "remote": 200,
    "applied": 25,
    "favorites": 40,
    "byCountry": [
      { "_id": "USA", "count": 250 },
      { "_id": "Canada", "count": 100 },
      { "_id": "UK", "count": 80 }
    ],
    "bySource": [
      { "_id": "linkedin", "count": 200 },
      { "_id": "indeed", "count": 150 },
      { "_id": "remoteok", "count": 150 }
    ]
  }
}
```

---

### Export Jobs

#### POST `/jobs/export`

Export jobs to JSON or CSV format.

**Request Body:**
```json
{
  "format": "csv",
  "filters": {
    "visaSponsorship.available": true,
    "location.country": "USA"
  }
}
```

**Parameters:**
- `format` (string): "json" or "csv" (default: "json")
- `filters` (object): MongoDB query filters

**Response (JSON format):**
```json
{
  "success": true,
  "jobs": [...]
}
```

**Response (CSV format):**
```csv
title,company,location.country,location.city,visaSponsorship.available,salary.min,salary.max,applicationUrl,postedDate
"Senior Full Stack Developer","Tech Corp","USA","San Francisco","true","120000","180000","https://...","2026-03-20T10:00:00.000Z"
```

---

## Go Scraper API

Base URL: `http://localhost:8080`

### Health Check

#### GET `/health`

**Response:**
```json
{
  "status": "ok",
  "service": "go-scraper",
  "time": 1711187400
}
```

### Scrape Jobs

#### POST `/api/scrape`

Trigger job scraping from multiple sources.

**Request Body:**
```json
{
  "query": "Software Developer",
  "location": "USA",
  "visa_sponsorship": true,
  "sources": ["linkedin", "indeed", "glassdoor"],
  "max_results": 50
}
```

**Response:**
```json
{
  "success": true,
  "jobs": [...],
  "count": 45
}
```

### Source-Specific Scraping

#### POST `/api/scrape/linkedin`
#### POST `/api/scrape/indeed`
#### POST `/api/scrape/glassdoor`

Same request/response format as general scrape endpoint.

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "error": "Invalid parameters"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error description"
}
```

---

## Rate Limiting

- Default: 100 requests per 15 minutes
- Configurable via environment variables
- Returns 429 Too Many Requests when exceeded

**429 Response:**
```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

---

## Data Models

### Job Object

```typescript
{
  _id: string,
  title: string,
  company: string,
  location: {
    country: string,
    city?: string,
    state?: string,
    isRemote: boolean
  },
  description: string,
  requirements: string[],
  responsibilities: string[],
  techStack: string[],
  visaSponsorship: {
    available: boolean,
    visaTypes: string[],
    note?: string
  },
  salary: {
    min?: number,
    max?: number,
    currency: string,
    period: 'yearly' | 'monthly' | 'hourly'
  },
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship',
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'principal',
  benefits: string[],
  applicationUrl: string,
  companyUrl?: string,
  source: string,
  sourceId?: string,
  postedDate: Date,
  expiryDate?: Date,
  matchScore: number,
  isFavorite: boolean,
  isApplied: boolean,
  applicationDate?: Date,
  notes?: string,
  status: 'new' | 'reviewed' | 'applied' | 'interviewing' | 'offered' | 'rejected' | 'archived',
  createdAt: Date,
  updatedAt: Date
}
```

---

## Example Usage

### JavaScript/Node.js

```javascript
const axios = require('axios');

// Search for jobs
async function searchJobs() {
  const response = await axios.post('http://localhost:5000/api/jobs/search', {
    query: 'MERN Stack Developer',
    location: 'USA',
    visaSponsorshipRequired: true,
    maxResults: 50
  });
  
  console.log(response.data);
}

// Get jobs with filters
async function getJobs() {
  const response = await axios.get('http://localhost:5000/api/jobs', {
    params: {
      page: 1,
      limit: 20,
      visaSponsorship: true,
      techStack: 'React,Node.js'
    }
  });
  
  console.log(response.data);
}
```

### Python

```python
import requests

# Search for jobs
def search_jobs():
    url = "http://localhost:5000/api/jobs/search"
    data = {
        "query": "MERN Stack Developer",
        "location": "USA",
        "visaSponsorshipRequired": True,
        "maxResults": 50
    }
    
    response = requests.post(url, json=data)
    print(response.json())

# Get jobs with filters
def get_jobs():
    url = "http://localhost:5000/api/jobs"
    params = {
        "page": 1,
        "limit": 20,
        "visaSponsorship": "true",
        "techStack": "React,Node.js"
    }
    
    response = requests.get(url, params=params)
    print(response.json())
```

---

## Webhooks (Future Feature)

Planned for future releases:
- Job alert notifications
- Application status updates
- New matching jobs notifications

---

**For support or questions, please open an issue on GitHub.**
