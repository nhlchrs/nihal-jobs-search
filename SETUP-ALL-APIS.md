# Setup Instructions for All Free Job APIs

## ✅ Already Working (No API Key Needed)

### 1. RemoteOK
- **Status**: ✅ Active
- **Jobs**: 30-50 remote positions
- **Setup**: None needed

### 2. Remotive  
- **Status**: ✅ Active
- **Jobs**: 50+ remote positions
- **Setup**: None needed

### 3. Arbeitnow
- **Status**: ✅ Active
- **Jobs**: 100+ EU jobs (Germany, Netherlands, etc.)
- **Setup**: None needed

---

## 🔑 Optional - Add API Keys for More Jobs

### 4. Adzuna (Recommended!)
**Status**: Needs free API key  
**Jobs**: 50-200 per search  
**Countries**: 20+ countries worldwide  

**Setup (5 minutes):**
1. Visit: https://developer.adzuna.com/signup
2. Sign up with your email
3. Get your `APP_ID` and `API_KEY`
4. Add to `backend/.env`:
```env
ADZUNA_APP_ID=your_app_id_here
ADZUNA_API_KEY=your_api_key_here
```
5. Restart backend server

**Why add it?**  
- 250 free API calls per month
- Jobs from USA, UK, Canada, Australia, Germany, Sweden, France, Spain, etc.
- Salary information included
- Very reliable

### 5. The Muse (Optional)
**Status**: Needs free API key  
**Jobs**: 50+ US-based positions with company profiles  
**Countries**: USA only  

**Setup:**
1. Visit: https://www.themuse.com/developers
2. Sign up for API access
3. Get your API key
4. Add to `backend/.env`:
```env
MUSE_API_KEY=your_api_key_here
```
5. Restart backend server

**Why add it?**  
- 500 free requests per day
- Detailed company profiles
- US tech companies
- Good for career research

---

## 📊 Expected Results

| APIs Active | Jobs Per Search | Time to Setup |
|-------------|-----------------|---------------|
| **RemoteOK + Remotive + Arbeitnow** | **150-200** | **0 minutes** ✅ |
| **+ Adzuna** | **250-350** | **5 minutes** ⭐ |
| **+ The Muse** | **300-400** | **10 minutes** |

---

## 🚀 Quick Start (Right Now!)

**Your app already has 3 APIs working!**

Just restart your backend:
```bash
cd backend
npm run dev
```

Then search for jobs:
- **Query**: "Software Developer" or "MERN Stack"
- **Location**: "USA", "Canada", "Germany", "Remote"
- **Visa Sponsorship**: Uncheck to see all jobs

You'll see jobs from:
- ✅ RemoteOK (remote tech jobs)
- ✅ Remotive (remote startups)
- ✅ Arbeitnow (EU jobs)

**Expected**: 150-200 real jobs without any setup!

---

## 🎯 Recommended Setup

**For best results, add Adzuna:**

```bash
# 1. Get free API key from Adzuna (5 minutes)
https://developer.adzuna.com/signup

# 2. Add to backend/.env:
ADZUNA_APP_ID=your_app_id
ADZUNA_API_KEY=your_api_key

# 3. Restart
npm run dev
```

**Now you'll have 250-350 jobs per search from 4 sources!**

---

## 💡 Search Tips

### For Maximum Results:
- **Uncheck "Visa Sponsorship Required"** (most jobs don't mention it)
- Search broadly: "Software Engineer" instead of "MERN Stack Developer"
- Try multiple locations: "USA", "Canada", "Remote"

### For Visa-Specific Jobs:
- Use search term: "Software Engineer H1B" or "Developer Visa Sponsorship"
- Check RemoteOK and Arbeitnow (mention visas more often)
- Research companies manually using h1bdata.info

### Best Locations:
- **Remote**: Most results (150-200 jobs)
- **USA**: Tech hubs (100-150 jobs with Adzuna)
- **Germany**: EU jobs via Arbeitnow (50-100 jobs)
- **Canada**: Tech companies (50-100 jobs with Adzuna)

---

## 🔧 Troubleshooting

### "I only see 20 jobs"
- ✅ Make sure you restarted the backend after adding APIs
- ✅ Try **unchecking "Visa Sponsorship Required"**
- ✅ Search for broader terms like "Software Engineer"

### "Adzuna shows 0 jobs"
- ✅ Check your `.env` file has correct `ADZUNA_APP_ID` and `ADZUNA_API_KEY`
- ✅ Make sure location is supported (USA, UK, Canada, Germany, etc.)
- ✅ Check backend logs for Adzuna error messages

### "Want even more jobs?"
Add The Muse API key for +50 US jobs with company profiles

---

## 📈 What You're Getting

### Without Any API Keys (Right Now):
- RemoteOK: 30-50 remote tech jobs
- Remotive: 50 remote startup jobs  
- Arbeitnow: 50-100 EU jobs
- **Total: 150-200 real jobs** ✅

### With Adzuna (5 minutes setup):
- All of the above PLUS
- Adzuna: 50-200 jobs (20+ countries)
- **Total: 250-350 real jobs** ⭐

### With Adzuna + The Muse (10 minutes setup):
- All of the above PLUS
- The Muse: 50 US jobs with profiles
- **Total: 300-400 real jobs** 🚀

---

## ✨ You're All Set!

**Your app now has 3 APIs working automatically!**

No API keys needed to start. Just restart your backend and search for jobs!

Add Adzuna later for 2-3x more results. 🎯
