# Country-Specific Job Portals
# Switzerland, Netherlands & France

## 🇨🇭 Switzerland

### Primary Job Portals
| Portal | URL | Focus | Visa Info |
|--------|-----|-------|-----------|
| **Jobs.ch** | https://www.jobs.ch | Leading Swiss job portal | Residency permit required |
| **LinkedIn.ch** | https://www.linkedin.com/jobs/search/?location=Switzerland | Professional network | Visa sponsorship available |
| **Indeed.ch** | https://www.indeed.ch | International jobs board | Wide range of positions |
| **Jobscout24.ch** | https://www.jobscout24.ch | Swiss recruitment | Focus on Swiss companies |
| **Glassdoor.ch** | https://www.glassdoor.ch | Company reviews + jobs | Salary info available |

### Switzerland Visa Information
- **Permit B**: Residence permit for employees (1 year, renewable)
- **Permit L**: Residence permit for short-term (up to 4 months)
- **Work Permit**: Required for non-EU/EFTA citizens
- **Salary Range**: CHF 120,000 - 180,000 per year (Senior Developer)
- **Currency**: Swiss Franc (CHF)

---

## 🇳🇱 Netherlands

### Primary Job Portals
| Portal | URL | Focus | Visa Info |
|--------|-----|-------|-----------|
| **LinkedIn.nl** | https://www.linkedin.com/jobs/search/?location=Netherlands | Professional network | EU Blue Card available |
| **Indeed.nl** | https://www.indeed.nl | International jobs board | Tech roles abundant |
| **Glassdoor.nl** | https://www.glassdoor.nl | Company reviews + jobs | Transparent salaries |
| **Totaljobs.nl** | https://www.totaljobs.nl | Dutch job portal | Local opportunities |
| **Monsterboard.nl** | https://www.monsterboard.nl | Monster Netherlands | Tech & IT focused |

### Netherlands Visa Information
- **Work Permit**: Required for non-EU/EFTA citizens
- **EU Blue Card**: For highly skilled workers (salary: €53,000+)
- **Residence Permit**: 5-year renewable visa
- **Salary Range**: EUR 60,000 - 90,000 per year (Senior Developer)
- **Currency**: Euro (EUR)
- **Special**: 30% Tax Ruling available for expat employees

---

## 🇫🇷 France

### Primary Job Portals
| Portal | URL | Focus | Visa Info |
|--------|-----|-------|-----------|
| **LinkedIn.fr** | https://www.linkedin.com/jobs/search/?location=France | Professional network | Visa sponsorship common |
| **Indeed.fr** | https://www.indeed.fr | International jobs board | Largest job board |
| **Pole-Emploi.fr** | https://www.pole-emploi.fr | National employment service | Government portal |
| **Glassdoor.fr** | https://www.glassdoor.fr | Company reviews + jobs | Employee insights |
| **JobiJoba.fr** | https://www.jobijoba.com | French job search engine | AI-powered matching |

### France Visa Information
- **Work Permit**: Required for non-EU/EFTA citizens
- **Residence Permit**: Long-stay visa
- **EU Blue Card**: For highly skilled workers (salary: €50,000+)
- **Salary Range**: EUR 55,000 - 85,000 per year (Senior Developer)
- **Currency**: Euro (EUR)
- **Special**: French tech sector growing rapidly (Paris Tech Hub)

---

## 🌍 API Integration Summary

### Our Job Aggregator Covers:

```json
{
  "Switzerland": [
    "Adzuna API (CH)",
    "RemoteOK (Remote)",
    "Remotive (Remote)",
    "ArbeitNow"
  ],
  "Netherlands": [
    "Adzuna API (NL)",
    "RemoteOK (Remote)",
    "Remotive (Remote)",
    "ArbeitNow"
  ],
  "France": [
    "Adzuna API (FR)",
    "RemoteOK (Remote)",
    "Remotive (Remote)",
    "The Muse"
  ]
}
```

### API Search Features:
- ✅ Visa sponsorship detection
- ✅ Country-specific currencies
- ✅ Local visa types (Permit B, EU Blue Card, etc.)
- ✅ Deduplication across sources
- ✅ Salary information
- ✅ Tech stack extraction

---

## 📊 Usage Examples

### Search in Switzerland Only:
```bash
POST /api/jobs/search
{
  "query": "React Developer",
  "location": "Switzerland",
  "visaSponsorshipRequired": true,
  "maxResults": 50
}
```

### Search All Three Countries:
```bash
POST /api/jobs/search
{
  "query": "MERN Stack Developer",
  "location": ["Switzerland", "Netherlands", "France"],
  "visaSponsorshipRequired": true,
  "maxResults": 50
}
```

### Response Includes:
```json
{
  "searchedLocations": ["Switzerland", "Netherlands", "France"],
  "searchMode": "Targeted (CH, NL, FR)",
  "totalFound": 245,
  "saved": 185,
  "jobPortals": {
    "Switzerland": [...],
    "Netherlands": [...],
    "France": [...]
  }
}
```

---

## 💡 Tips for Job Seekers

### Switzerland 🇨🇭
- Tech salary higher than EU average
- Many English-speaking companies (Zurich, Bern)
- Banking & Finance sector strong
- Apply early (3-6 months before start date)

### Netherlands 🇳🇱
- Tech sector very open to internationals
- Amsterdam, Rotterdam, Utrecht are tech hubs
- English widely spoken
- 30% tax ruling makes it financially attractive
- Cycling culture & work-life balance

### France 🇫🇷
- Growing AI & Tech startup scene
- Paris has vibrant startup ecosystem
- SCHENGEN visa may facilitate travel
- Learn basic French (helpful but not required in tech)
- Good public transport

---

## 🔗 Direct Manual Search

If you want to search directly:

**Switzerland**: Visit [Jobs.ch](https://www.jobs.ch) or [LinkedIn.ch](https://www.linkedin.com/jobs/search/?location=Switzerland)

**Netherlands**: Visit [Indeed.nl](https://www.indeed.nl) or [LinkedIn.nl](https://www.linkedin.com/jobs/search/?location=Netherlands)

**France**: Visit [LinkedIn.fr](https://www.linkedin.com/jobs/search/?location=France) or [Indeed.fr](https://www.indeed.fr)

---

**Last Updated**: June 2026
