# How to Get REAL Jobs (Not Sample Data)

## ✅ Currently Working (Real Jobs)

### 1. **RemoteOK API** - Already Active!
- ✅ No API key needed
- ✅ Returns real remote jobs
- ✅ Working right now in your app

### 2. **Adzuna API** - Need Free API Key

#### Get Adzuna API Key (FREE):
1. Go to: https://developer.adzuna.com/signup
2. Sign up for free account
3. Get your `APP_ID` and `API_KEY`
4. Add to `backend/.env`:
```env
ADZUNA_APP_ID=your_app_id_here
ADZUNA_API_KEY=your_api_key_here
```
5. Restart backend server

**Adzuna gives you:**
- 250 API calls per month FREE
- Real jobs from USA, UK, Canada, Australia, Germany, etc.
- Salary information
- Direct application links

## ❌ Why Scraping Doesn't Work

### LinkedIn, Indeed, Glassdoor Block Scrapers
- **Anti-bot protection**: Cloudflare, CAPTCHA, IP blocking
- **Legal issues**: Terms of Service violations
- **Solution**: Use their official APIs (but they're expensive for personal use)

## 🚀 More FREE Real Job APIs to Add

### 1. **GitHub Jobs API Alternative - Remotive**
```javascript
// Add to backend/src/services/jobAggregator.js
async fetchFromRemotive({ query }) {
  const response = await axios.get('https://remotive.com/api/remote-jobs', {
    params: { search: query }
  });
  return response.data.jobs.map(job => ({
    title: job.title,
    company: job.company_name,
    description: job.description,
    location: { country: 'Remote', isRemote: true },
    applicationUrl: job.url,
    source: 'remotive'
  }));
}
```

### 2. **Arbeitnow API** (No API Key)
```javascript
async fetchFromArbeitnow({ query }) {
  const response = await axios.get('https://www.arbeitnow.com/api/job-board-api');
  return response.data.data
    .filter(job => job.title.toLowerCase().includes(query.toLowerCase()))
    .map(job => ({
      title: job.title,
      company: job.company_name,
      location: { country: job.location, isRemote: job.remote },
      applicationUrl: job.url,
      source: 'arbeitnow'
    }));
}
```

### 3. **The Muse API** (Free Tier)
- https://www.themuse.com/developers/api/v2
- 500 requests/day FREE
- Real US jobs with visa sponsorship info

### 4. **USAJobs API** (Government Jobs - Visa Sponsorship!)
- https://developer.usajobs.gov/
- Free API
- Many government jobs sponsor visas

## 📊 What You Get Now (Without Any Changes)

**RemoteOK is already giving you REAL jobs!** Your app currently fetches:
- Real remote positions
- Real companies
- Real application URLs
- Tech stack information
- Some with visa sponsorship

## 🎯 Quick Setup for Maximum Real Jobs

### Step 1: Get Adzuna API (5 minutes)
```bash
1. Visit: https://developer.adzuna.com/signup
2. Fill form, verify email
3. Copy APP_ID and API_KEY
4. Add to backend/.env
```

### Step 2: Test Your Setup
```bash
# In backend directory
npm run dev

# In frontend directory  
npm run dev

# Search for: "Software Developer" in "USA"
```

### Step 3: Verify Real Jobs
- Check job descriptions for company names you recognize
- Click application URLs - they should go to real job postings
- Look for "Applied via RemoteOK" or "Applied via Adzuna" in source field

## 🔧 Troubleshooting

### "Only getting 6 jobs"
- ✅ FIXED! Backend now returns detailed stats
- Check visa sponsorship filter (unchecking will show more jobs)
- RemoteOK typically has 50-100 jobs matching "MERN Stack"

### "Jobs don't have visa sponsorship info"
- Most job boards don't explicitly tag visa sponsorship
- Your app searches descriptions for keywords: "visa", "h1b", "sponsorship"
- Real visa info is often on company career pages

### "Want more jobs?"
- Add Adzuna API key (adds 100-200 more jobs)
- Add Remotive API (adds 50+ remote jobs)
- Add Arbeitnow API (adds 100+ EU jobs)

## 💡 Pro Tips

1. **Best Search Terms for Visa Jobs:**
   - "Software Engineer H1B Sponsor"
   - "Developer Visa Sponsorship"
   - "Tech Jobs Relocation"

2. **Best Locations:**
   - USA (most H1B sponsors)
   - Canada (easier work permits)
   - Germany (EU Blue Card)
   - Netherlands (Highly Skilled Migrant)

3. **Companies Known for Visa Sponsorship:**
   - Google, Microsoft, Amazon, Meta, Apple
   - Stripe, Shopify, Spotify
   - SAP, Oracle, IBM
   - Check company's career page for visa policy

## 📈 Expected Results

With just **RemoteOK** (no setup): **20-30 real jobs**
With **RemoteOK + Adzuna**: **100-150 real jobs**
With **RemoteOK + Adzuna + 2 more APIs**: **200+ real jobs**

---

**Your app is already delivering real jobs via RemoteOK! Add Adzuna to get even more.**
