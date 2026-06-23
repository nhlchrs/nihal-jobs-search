import axios from 'axios';
import Job from '../models/Job.js';
import logger from '../utils/logger.js';

class JobAggregatorService {
  constructor() {
    this.sources = {
      adzuna: this.fetchFromAdzuna.bind(this),
      remoteok: this.fetchFromRemoteOK.bind(this),
      remotive: this.fetchFromRemotive.bind(this),
      arbeitnow: this.fetchFromArbeitnow.bind(this),
      themuse: this.fetchFromTheMuse.bind(this)
      // goScraper disabled - use free APIs instead
      // github: deprecated
    };
  }

  async aggregateJobs(searchParams) {
    const {
      query = 'Software Developer MERN Stack',
      location = ['Switzerland', 'Netherlands', 'France'],
      visaSponsorshipRequired = true,
      maxResults = 50,
      targetedSearch = true // For Switzerland, Netherlands, France focus
    } = searchParams;

    // Support multiple locations: Switzerland, Netherlands, France (Priority countries)
    const locations = Array.isArray(location) ? location : [location];
    const allLocationResults = [];
    const priorityCountries = ['Switzerland', 'Netherlands', 'France'];
    const isFocusedSearch = targetedSearch && locations.every(loc => priorityCountries.includes(loc));

    console.log('='.repeat(80));
    console.log('🔍 JOB AGGREGATION STARTED');
    console.log('='.repeat(80));
    console.log(`Query: ${query}`);
    console.log(`Locations: [${locations.join(', ')}]`);
    console.log(`Visa Sponsorship Required: ${visaSponsorshipRequired}`);
    console.log(`Max Results: ${maxResults}`);
    console.log(`Targeted Search Mode: ${isFocusedSearch ? 'ENABLED (CH, NL, FR)' : 'DISABLED'}`);
    console.log('='.repeat(80));

    logger.info(`Starting job aggregation: ${query} in [${locations.join(', ')}]`);
    logger.info(`Targeted Search Mode: ${isFocusedSearch ? 'ENABLED (Switzerland, Netherlands, France)' : 'DISABLED'}`);

    const results = [];
    const errors = [];

    // Process each location
    for (const currentLocation of locations) {
      console.log(`\n📍 Processing Location: ${currentLocation}`);
      logger.info(`Processing location: ${currentLocation}`);
      
      // Fetch from all sources in parallel
      const promises = Object.entries(this.sources).map(async ([sourceName, fetchFunction]) => {
        try {
          console.log(`  ↳ Fetching from ${sourceName} for ${currentLocation}...`);
          logger.info(`Fetching from ${sourceName} for ${currentLocation}...`);
          const jobs = await fetchFunction({ query, location: currentLocation, visaSponsorshipRequired, targetCountry: isFocusedSearch ? currentLocation : null });
          console.log(`  ✅ Fetched ${jobs.length} jobs from ${sourceName} in ${currentLocation}`);
          logger.info(`Fetched ${jobs.length} jobs from ${sourceName} in ${currentLocation}`);
          return { sourceName, jobs, error: null, location: currentLocation };
        } catch (error) {
          console.log(`  ❌ Error fetching from ${sourceName}: ${error.message}`);
          logger.error(`Error fetching from ${sourceName}: ${error.message}`);
          return { sourceName, jobs: [], error: error.message, location: currentLocation };
        }
      });

      const sourcesResults = await Promise.all(promises);

      // Aggregate results for this location
      for (const { sourceName, jobs, error, location: jobLocation } of sourcesResults) {
        if (error) {
          errors.push({ source: sourceName, location: jobLocation, error });
        } else {
          results.push(...jobs);
          allLocationResults.push({ location: jobLocation, sourceName, count: jobs.length });
        }
      }
    }

    console.log(`\n📊 Total Jobs Fetched: ${results.length}`);
    logger.info(`Total jobs fetched: ${results.length}`);

    // Remove duplicates based on title + company
    const uniqueJobs = this.deduplicateJobs(results);
    console.log(`\n🔄 After Deduplication: ${uniqueJobs.length} unique jobs`);
    logger.info(`After deduplication: ${uniqueJobs.length} unique jobs`);

    // ⚠️ VISA FILTER COMMENTED OUT FOR DEBUGGING
    // Filter for visa sponsorship if required
    // const filteredJobs = visaSponsorshipRequired
    //   ? uniqueJobs.filter(job => job.visaSponsorship?.available)
    //   : uniqueJobs;
    
    // For now, use all unique jobs (filters disabled)
    const filteredJobs = uniqueJobs;
    
    console.log(`\n⏭️  After Filters: ${filteredJobs.length} jobs (FILTERS DISABLED - using all jobs)`);
    logger.info(`After filters: ${filteredJobs.length} jobs (FILTERS DISABLED)`);

    // Limit results
    const limitedJobs = filteredJobs.slice(0, maxResults);
    console.log(`\n📌 Limited to ${maxResults}: ${limitedJobs.length} jobs`);
    logger.info(`Limited to ${maxResults}: ${limitedJobs.length} jobs`);

    // Save to database
    const savedJobs = await this.saveJobs(limitedJobs);
    console.log(`\n💾 Saved to Database: ${savedJobs.length} jobs`);
    logger.info(`Successfully saved: ${savedJobs.length} jobs to database`);

    console.log('\n' + '='.repeat(80));
    console.log('✨ JOB AGGREGATION COMPLETED SUCCESSFULLY');
    console.log('='.repeat(80));
    console.log(`📊 SUMMARY:`);
    console.log(`  • Total Fetched: ${results.length}`);
    console.log(`  • Unique Jobs: ${uniqueJobs.length}`);
    console.log(`  • After Filters: ${filteredJobs.length}`);
    console.log(`  • Saved to DB: ${savedJobs.length}`);
    console.log(`  • Errors: ${errors.length}`);
    console.log('='.repeat(80) + '\n');

    return {
      searchedLocations: locations,
      searchMode: isFocusedSearch ? 'Targeted (CH, NL, FR)' : 'Global',
      totalFound: results.length,
      uniqueJobs: uniqueJobs.length,
      afterFilters: filteredJobs.length,
      saved: savedJobs.length,
      jobs: savedJobs,
      locationBreakdown: allLocationResults,
      jobPortals: this.getCountryJobPortals(locations),
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async fetchFromAdzuna({ query, location, targetCountry }) {
    // Adzuna API integration - Optimized for Switzerland, Netherlands, France
    const appId = process.env.ADZUNA_APP_ID;
    const apiKey = process.env.ADZUNA_API_KEY;

    console.log(`\n[ADZUNA] Starting fetch for ${location}`);

    if (!appId || !apiKey) {
      console.log(`[ADZUNA] ❌ Credentials not configured`);
      logger.warn('Adzuna credentials not configured');
      return [];
    }

    const country = this.getAdzunaCountryCode(location);
    const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/1`;

    try {
      console.log(`[ADZUNA] API URL: ${url}`);
      console.log(`[ADZUNA] Query: "${query}", Location: "${location}"`);
      logger.info(`Calling Adzuna API: ${url} with query="${query}", location="${location}", targetCountry="${targetCountry}"`);
      
      const response = await axios.get(url, {
        params: {
          app_id: appId,
          app_key: apiKey,
          what: query,
          results_per_page: 50
        },
        timeout: 10000
      });

      console.log(`[ADZUNA] ✅ Response received: ${response.data.results?.length || 0} jobs`);
      logger.info(`Adzuna response: ${response.data.results?.length || 0} jobs`);
      
      if (!response.data.results || response.data.results.length === 0) {
        console.log(`[ADZUNA] ⚠️  No results for query="${query}" in ${country}`);
        logger.warn(`Adzuna returned no results for query="${query}" in ${country}`);
        return [];
      }

      const normalized = response.data.results.map(job => this.normalizeAdzunaJob(job));
      console.log(`[ADZUNA] ✅ Normalized ${normalized.length} jobs`);
      return normalized;
    } catch (error) {
      console.log(`[ADZUNA] ❌ API error: ${error.message}`);
      logger.error(`Adzuna API error: ${error.message}`, {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      return [];
    }
  }

  async fetchFromRemoteOK({ query, targetCountry }) {
    // RemoteOK API - Works globally, excellent for CH, NL, FR
    console.log(`\n[REMOTEOK] Starting fetch`);
    try {
      console.log(`[REMOTEOK] Calling API...`);
      const response = await axios.get('https://remoteok.com/api', {
        headers: {
          'User-Agent': 'JobSearchAgent/1.0'
        },
        timeout: 10000
      });

      const jobs = response.data.slice(1); // First item is metadata
      console.log(`[REMOTEOK] ✅ Response received: ${jobs.length} total items`);

      // Filter and validate jobs
      const filtered = jobs
        .filter(job => {
          // Ensure job has required fields
          if (!job.position || !job.company || !job.id) {
            return false;
          }
          
          const searchTerms = query.toLowerCase().split(' ');
          const jobText = `${job.position} ${job.description} ${job.tags?.join(' ')}`.toLowerCase();
          return searchTerms.some(term => jobText.includes(term));
        })
        .map(job => this.normalizeRemoteOKJob(job))
        .slice(0, 50);

      console.log(`[REMOTEOK] ✅ Filtered & normalized: ${filtered.length} jobs`);
      return filtered;
    } catch (error) {
      console.log(`[REMOTEOK] ❌ Error: ${error.message}`);
      logger.error(`RemoteOK error: ${error.message}`);
      return [];
    }
  }

  async fetchFromRemotive({ query, targetCountry }) {
    // Remotive API - Focused on remote roles suitable for European market
    console.log(`\n[REMOTIVE] Starting fetch`);
    try {
      console.log(`[REMOTIVE] Calling API...`);
      const response = await axios.get('https://remotive.com/api/remote-jobs', {
        params: {
          search: query,
          limit: 50
        },
        timeout: 10000
      });

      console.log(`[REMOTIVE] ✅ Response received: ${response.data.jobs?.length || 0} jobs`);

      if (!response.data.jobs || response.data.jobs.length === 0) {
        console.log(`[REMOTIVE] ⚠️  No results returned`);
        logger.info('Remotive returned no results');
        return [];
      }

      const filtered = response.data.jobs
        .filter(job => job.job_type === 'full_time')
        .map(job => this.normalizeRemotiveJob(job))
        .slice(0, 50);

      console.log(`[REMOTIVE] ✅ Filtered & normalized: ${filtered.length} jobs`);
      return filtered;
    } catch (error) {
      console.log(`[REMOTIVE] ❌ Error: ${error.message}`);
      logger.error(`Remotive error: ${error.message}`);
      return [];
    }
  }

  async fetchFromArbeitnow({ query, targetCountry }) {
    // ArbeitNow - Popular in Germany, Switzerland, Austria, Netherlands
    console.log(`\n[ARBEITNOW] Starting fetch`);
    try {
      console.log(`[ARBEITNOW] Calling API...`);
      const response = await axios.get('https://www.arbeitnow.com/api/job-board-api', {
        timeout: 10000
      });

      console.log(`[ARBEITNOW] ✅ Response received: ${response.data.data?.length || 0} jobs`);

      if (!response.data.data || response.data.data.length === 0) {
        console.log(`[ARBEITNOW] ⚠️  No results returned`);
        logger.info('Arbeitnow returned no results');
        return [];
      }

      const filtered = response.data.data
        .filter(job => {
          if (!job.title || !job.company_name) return false;
          const searchTerms = query.toLowerCase().split(' ');
          const jobText = `${job.title} ${job.description || ''}`.toLowerCase();
          return searchTerms.some(term => jobText.includes(term));
        })
        .map(job => this.normalizeArbeitnowJob(job))
        .slice(0, 50);

      console.log(`[ARBEITNOW] ✅ Filtered & normalized: ${filtered.length} jobs`);
      return filtered;
    } catch (error) {
      console.log(`[ARBEITNOW] ❌ Error: ${error.message}`);
      logger.error(`Arbeitnow error: ${error.message}`);
      return [];
    }
  }

  async fetchFromTheMuse({ query, location }) {
    const apiKey = process.env.MUSE_API_KEY;
    
    console.log(`\n[THEMUSE] Starting fetch for ${location}`);
    
    if (!apiKey) {
      console.log(`[THEMUSE] ⚠️  API key not configured`);
      logger.info('The Muse API key not configured - skipping');
      return [];
    }

    try {
      console.log(`[THEMUSE] Calling API...`);
      const response = await axios.get('https://www.themuse.com/api/public/jobs', {
        params: {
          api_key: apiKey,
          page: 1,
          descending: true,
          category: 'Software Engineering',
          location: location
        },
        timeout: 15000
      });

      console.log(`[THEMUSE] ✅ Response received: ${response.data.results?.length || 0} jobs`);

      if (!response.data.results || response.data.results.length === 0) {
        console.log(`[THEMUSE] ⚠️  No results returned`);
        logger.info('The Muse returned no results');
        return [];
      }

      const filtered = response.data.results
        .map(job => this.normalizeMuseJob(job))
        .slice(0, 50);

      console.log(`[THEMUSE] ✅ Filtered & normalized: ${filtered.length} jobs`);
      return filtered;
    } catch (error) {
      console.log(`[THEMUSE] ❌ Error: ${error.message}`);
      logger.error(`The Muse error: ${error.message}`);
      return [];
    }
  }

  async fetchFromGitHub({ query, location }) {
    // GitHub Jobs API (deprecated but kept for structure)
    // You can replace with other APIs or your Go scraper
    logger.info('GitHub Jobs API is deprecated, using alternative sources');
    return [];
  }

  async fetchFromGoScraper({ query, location, visaSponsorshipRequired }) {
    const goScraperUrl = process.env.GO_SCRAPER_URL || 'http://localhost:8080';

    try {
      const response = await axios.post(`${goScraperUrl}/api/scrape`, {
        query,
        location,
        visa_sponsorship: visaSponsorshipRequired,
        sources: ['linkedin', 'indeed', 'glassdoor']
      }, {
        timeout: 30000
      });

      return response.data.jobs || [];
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        logger.warn('Go scraper service not available');
      } else {
        logger.error(`Go scraper error: ${error.message}`);
      }
      return [];
    }
  }

  normalizeAdzunaJob(job) {
    const fullText = `${job.title} ${job.description}`;
    const hasVisa = this.detectVisaSponsorship(fullText);
    const country = job.location.area[0] || 'Unknown';
    const visaTypes = this.getCountryVisaTypes(country, hasVisa);
    const currency = this.getCountryCurrency(country);
    
    // Generate unique sourceId
    const sourceId = `adzuna-${job.id}`;
    
    console.log(`[NORMALIZE-ADZUNA] ${job.title} | ${country} | Visa: ${hasVisa}`);
    
    return {
      title: job.title,
      company: job.company.display_name,
      location: {
        country: country,
        city: job.location.area[2] || '',
        isRemote: job.title.toLowerCase().includes('remote') || 
                  (job.description && job.description.toLowerCase().includes('remote'))
      },
      description: job.description,
      requirements: [],
      techStack: this.extractTechStack(job.description),
      visaSponsorship: {
        available: hasVisa,
        visaTypes: visaTypes,
        note: hasVisa ? `Visa sponsorship available in ${country}` : ''
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: currency
      },
      applicationUrl: job.redirect_url,
      companyUrl: '',
      source: 'adzuna',
      sourceId: sourceId,
      postedDate: new Date(job.created)
    };
  }

  normalizeRemoteOKJob(job) {
    const fullText = `${job.position} ${job.description || ''}`;
    const hasVisa = this.detectVisaSponsorship(fullText);
    const country = job.company_location || 'Remote';
    const visaTypes = this.getCountryVisaTypes(country, hasVisa);
    const currency = this.getCountryCurrency(country);
    
    // Generate unique sourceId with timestamp to avoid conflicts
    const sourceId = job.id ? `remoteok-${job.id}` : `remoteok-${job.slug || Date.now()}`;
    
    // Fix date handling - RemoteOK uses epoch timestamp in seconds
    let postedDate = new Date();
    if (job.date) {
      // If date is a number (timestamp), convert it
      if (typeof job.date === 'number' && job.date > 0) {
        // Check if it's in seconds or milliseconds
        const timestamp = job.date < 10000000000 ? job.date * 1000 : job.date;
        const testDate = new Date(timestamp);
        if (!isNaN(testDate.getTime())) {
          postedDate = testDate;
        }
      } else if (typeof job.date === 'string') {
        const testDate = new Date(job.date);
        if (!isNaN(testDate.getTime())) {
          postedDate = testDate;
        }
      }
    }
    
    return {
      title: job.position,
      company: job.company,
      location: {
        country: country,
        city: '',
        isRemote: true
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: visaTypes,
        note: hasVisa ? `Remote position with visa sponsorship (${country})` : 'Remote position'
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: currency
      },
      applicationUrl: job.url || `https://remoteok.com/remote-jobs/${job.id}`,
      companyUrl: job.company_url || '',
      source: 'remoteok',
      sourceId: sourceId,
      postedDate: postedDate
    };
  }

  normalizeRemotiveJob(job) {
    const fullText = `${job.title} ${job.description || ''}`;
    const hasVisa = this.detectVisaSponsorship(fullText);
    const country = job.candidate_required_location || 'Remote';
    const visaTypes = this.getCountryVisaTypes(country, hasVisa);
    const currency = this.getCountryCurrency(country);
    
    return {
      title: job.title,
      company: job.company_name,
      location: {
        country: country,
        city: '',
        isRemote: true
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: visaTypes,
        note: hasVisa ? `Remote position with visa sponsorship (${country})` : 'Remote position - worldwide'
      },
      salary: {
        min: job.salary_min || 0,
        max: job.salary_max || 0,
        currency: currency
      },
      applicationUrl: job.url,
      companyUrl: job.company_logo_url || '',
      source: 'remotive',
      sourceId: `remotive-${job.id}`,
      postedDate: new Date(job.publication_date || Date.now())
    };
  }

  normalizeArbeitnowJob(job) {
    const fullText = `${job.title} ${job.description || ''}`;
    const hasVisa = this.detectVisaSponsorship(fullText);
    const country = job.location || 'Remote';
    const visaTypes = this.getCountryVisaTypes(country, hasVisa);
    const currency = this.getCountryCurrency(country);
    
    return {
      title: job.title,
      company: job.company_name,
      location: {
        country: country,
        city: '',
        isRemote: job.remote
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: visaTypes,
        note: hasVisa ? `Visa sponsorship available in ${country}` : 'Check with employer'
      },
      salary: {
        min: 0,
        max: 0,
        currency: currency
      },
      applicationUrl: job.url,
      companyUrl: '',
      source: 'arbeitnow',
      sourceId: `arbeitnow-${job.slug}`,
      postedDate: new Date(job.created_at || Date.now())
    };
  }

  normalizeMuseJob(job) {
    const fullText = `${job.name} ${job.contents || ''}`;
    const hasVisa = this.detectVisaSponsorship(fullText);
    const country = job.locations?.[0]?.name || 'USA';
    const visaTypes = this.getCountryVisaTypes(country, hasVisa);
    const currency = this.getCountryCurrency(country);
    
    return {
      title: job.name,
      company: job.company.name,
      location: {
        country: country,
        city: '',
        isRemote: job.locations?.[0]?.name?.includes('Flexible') || false
      },
      description: job.contents || '',
      requirements: [],
      techStack: this.extractTechStack(job.contents || ''),
      visaSponsorship: {
        available: hasVisa,
        visaTypes: visaTypes,
        note: hasVisa ? `Visa sponsorship available in ${country}` : `Position based in ${country}`
      },
      salary: {
        min: 0,
        max: 0,
        currency: currency
      },
      applicationUrl: job.refs.landing_page,
      companyUrl: `https://www.themuse.com/companies/${job.company.short_name}`,
      source: 'themuse',
      sourceId: `themuse-${job.id}`,
      postedDate: new Date(job.publication_date || Date.now())
    };
  }

  extractTechStack(description) {
    const techKeywords = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB',
      'Python', 'Java', 'Go', 'Golang', 'Rust', 'C++', 'C#',
      'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
      'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'REST',
      'Vue', 'Angular', 'Next.js', 'Nest.js', 'Django', 'Flask',
      'DevOps', 'CI/CD', 'Git', 'Agile', 'Scrum'
    ];

    return techKeywords.filter(tech =>
      description.toLowerCase().includes(tech.toLowerCase())
    );
  }

  detectVisaSponsorship(text) {
    if (!text) return false;
    
    const visaKeywords = [
      'visa sponsorship',
      'visa sponsor',
      'h1b',
      'h-1b',
      'h1-b',
      'work permit',
      'sponsorship available',
      'will sponsor',
      'can sponsor',
      'visa support',
      'relocation assistance',
      'relocation package',
      'immigration support',
      'work authorization',
      'eligible for sponsorship',
      'sponsorship provided',
      'international candidates',
      'overseas candidates',
      'global talent',
      'work visa',
      'employment visa',
      'right to work',
      'open to all nationalities',
      'all backgrounds welcome',
      'residence permit',
      'eu blue card',
      'schengen visa',
      'permit b',
      'permit l'
    ];

    const lowerText = text.toLowerCase();
    return visaKeywords.some(keyword => lowerText.includes(keyword));
  }

  getCountryVisaTypes(country, hasVisa) {
    if (!hasVisa) return [];

    const visaMap = {
      'Switzerland': ['Residence Permit B', 'Residence Permit L'],
      'Netherlands': ['Work Permit', 'Residence Permit', 'EU Blue Card'],
      'France': ['Work Permit', 'Residence Permit', 'EU Blue Card'],
      'Germany': ['EU Blue Card', 'Work Permit'],
      'Austria': ['Work Permit', 'Residence Permit'],
      'Belgium': ['Work Permit', 'Residence Permit'],
      'USA': ['H1B', 'L1', 'O1'],
      'UK': ['Skilled Worker Visa', 'Global Talent Visa'],
      'Canada': ['Work Permit', 'PR'],
      'Australia': ['Skilled Visa', '186 Visa']
    };

    return visaMap[country] || ['Work Permit', 'Residence Permit'];
  }

  getCountryCurrency(country) {
    const currencyMap = {
      'Switzerland': 'CHF',
      'Netherlands': 'EUR',
      'France': 'EUR',
      'Germany': 'EUR',
      'Austria': 'EUR',
      'Belgium': 'EUR',
      'Spain': 'EUR',
      'Italy': 'EUR',
      'Poland': 'PLN',
      'Sweden': 'SEK',
      'UK': 'GBP',
      'USA': 'USD',
      'Canada': 'CAD',
      'Australia': 'AUD',
      'India': 'INR',
      'Brazil': 'BRL',
      'Mexico': 'MXN',
      'Singapore': 'SGD',
      'Remote': 'USD'
    };

    return currencyMap[country] || 'USD';
  }

  deduplicateJobs(jobs) {
    console.log(`[DEDUP] Processing ${jobs.length} jobs for duplicates...`);
    const seen = new Map();
    let duplicatesFound = 0;

    const unique = jobs.filter(job => {
      const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}`;
      if (seen.has(key)) {
        duplicatesFound++;
        return false;
      }
      seen.set(key, true);
      return true;
    });

    console.log(`[DEDUP] ✅ Duplicates removed: ${duplicatesFound}, Unique: ${unique.length}`);
    return unique;
  }

  async saveJobs(jobs) {
    console.log(`\n[DATABASE] Starting to save ${jobs.length} jobs...`);
    const savedJobs = [];
    let updated = 0;
    let created = 0;
    let failed = 0;

    for (const jobData of jobs) {
      try {
        // Ensure required fields are present
        if (!jobData.title || !jobData.company) {
          console.log(`[DATABASE] ⚠️  Skipping job with missing fields`);
          logger.warn(`Skipping job with missing required fields`);
          failed++;
          continue;
        }

        const existingJob = await Job.findOne({
          sourceId: jobData.sourceId,
          source: jobData.source
        });

        if (existingJob) {
          // Update existing job
          Object.assign(existingJob, jobData);
          existingJob.updatedAt = new Date();
          await existingJob.save();
          savedJobs.push(existingJob);
          updated++;
          console.log(`[DATABASE] 🔄 Updated: ${jobData.title} from ${jobData.source}`);
        } else {
          // Create new job
          const newJob = new Job(jobData);
          await newJob.save();
          savedJobs.push(newJob);
          created++;
          console.log(`[DATABASE] ✨ Created: ${jobData.title} from ${jobData.source}`);
        }
      } catch (error) {
        console.log(`[DATABASE] ❌ Error saving job "${jobData.title}": ${error.message}`);
        logger.error(`Error saving job "${jobData.title}" from ${jobData.source}: ${error.message}`);
        failed++;
      }
    }

    console.log(`\n[DATABASE] ✅ Save Complete - Created: ${created}, Updated: ${updated}, Failed: ${failed}`);
    logger.info(`Jobs saved - Created: ${created}, Updated: ${updated}, Failed: ${failed}`);

    return savedJobs;
  }

  getAdzunaCountryCode(location) {
    const countryMap = {
      'USA': 'us',
      'United States': 'us',
      'UK': 'gb',
      'United Kingdom': 'gb',
      'Canada': 'ca',
      'Australia': 'au',
      'Germany': 'de',
      'Netherlands': 'nl',
      'Singapore': 'sg',
      'Austria': 'at',
      'Belgium': 'be',
      'Brazil': 'br',
      'France': 'fr',
      'India': 'in',
      'Italy': 'it',
      'Mexico': 'mx',
      'New Zealand': 'nz',
      'Poland': 'pl',
      'Russia': 'ru',
      'South Africa': 'za',
      'Spain': 'es',
      'Sweden': 'se',
      'Switzerland': 'ch'
    };

    return countryMap[location] || 'us';
  }

  getCountryJobPortals(locations) {
    const portals = {
      'Switzerland': [
        { name: 'Jobs.ch', url: 'https://www.jobs.ch', description: 'Leading Swiss job portal' },
        { name: 'LinkedIn.ch', url: 'https://www.linkedin.com/jobs/search/?location=Switzerland', description: 'LinkedIn Switzerland jobs' },
        { name: 'Indeed.ch', url: 'https://www.indeed.ch', description: 'Indeed Switzerland' },
        { name: 'Jobscout24.ch', url: 'https://www.jobscout24.ch', description: 'Swiss recruitment platform' },
        { name: 'Glassdoor.ch', url: 'https://www.glassdoor.ch', description: 'Glassdoor Switzerland' }
      ],
      'Netherlands': [
        { name: 'LinkedIn.nl', url: 'https://www.linkedin.com/jobs/search/?location=Netherlands', description: 'LinkedIn Netherlands jobs' },
        { name: 'Indeed.nl', url: 'https://www.indeed.nl', description: 'Indeed Netherlands' },
        { name: 'Glassdoor.nl', url: 'https://www.glassdoor.nl', description: 'Glassdoor Netherlands' },
        { name: 'Totaljobs.nl', url: 'https://www.totaljobs.nl', description: 'Dutch job portal' },
        { name: 'Monsterboard.nl', url: 'https://www.monsterboard.nl', description: 'Monster Netherlands' }
      ],
      'France': [
        { name: 'LinkedIn.fr', url: 'https://www.linkedin.com/jobs/search/?location=France', description: 'LinkedIn France jobs' },
        { name: 'Indeed.fr', url: 'https://www.indeed.fr', description: 'Indeed France' },
        { name: 'Pole-Emploi.fr', url: 'https://www.pole-emploi.fr', description: 'French national employment service' },
        { name: 'Glassdoor.fr', url: 'https://www.glassdoor.fr', description: 'Glassdoor France' },
        { name: 'JobiJoba.fr', url: 'https://www.jobijoba.com', description: 'French job search engine' }
      ]
    };

    const result = {};
    for (const location of locations) {
      if (portals[location]) {
        result[location] = portals[location];
      }
    }

    return result;
  }
}

export default new JobAggregatorService();
