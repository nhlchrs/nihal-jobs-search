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
      location = 'USA',
      visaSponsorshipRequired = true,
      maxResults = 50
    } = searchParams;

    logger.info(`Starting job aggregation: ${query} in ${location}`);

    const results = [];
    const errors = [];

    // Fetch from all sources in parallel
    const promises = Object.entries(this.sources).map(async ([sourceName, fetchFunction]) => {
      try {
        logger.info(`Fetching from ${sourceName}...`);
        const jobs = await fetchFunction({ query, location, visaSponsorshipRequired });
        logger.info(`Fetched ${jobs.length} jobs from ${sourceName}`);
        return { sourceName, jobs, error: null };
      } catch (error) {
        logger.error(`Error fetching from ${sourceName}: ${error.message}`);
        return { sourceName, jobs: [], error: error.message };
      }
    });

    const sourcesResults = await Promise.all(promises);

    // Aggregate results
    for (const { sourceName, jobs, error } of sourcesResults) {
      if (error) {
        errors.push({ source: sourceName, error });
      } else {
        results.push(...jobs);
      }
    }

    // Remove duplicates based on title + company
    const uniqueJobs = this.deduplicateJobs(results);
    logger.info(`After deduplication: ${uniqueJobs.length} unique jobs`);

    // Filter for visa sponsorship if required
    const filteredJobs = visaSponsorshipRequired
      ? uniqueJobs.filter(job => job.visaSponsorship?.available)
      : uniqueJobs;
    
    logger.info(`After visa filter: ${filteredJobs.length} jobs (visa required: ${visaSponsorshipRequired})`);

    // Limit results
    const limitedJobs = filteredJobs.slice(0, maxResults);

    // Save to database
    const savedJobs = await this.saveJobs(limitedJobs);
    logger.info(`Successfully saved: ${savedJobs.length} jobs to database`);

    return {
      totalFound: results.length,
      uniqueJobs: uniqueJobs.length,
      afterFilters: filteredJobs.length,
      saved: savedJobs.length,
      jobs: savedJobs,
      sources: sourcesResults.map(({ sourceName, jobs, error }) => ({
        name: sourceName,
        count: jobs.length,
        error
      })),
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async fetchFromAdzuna({ query, location }) {
    // Adzuna API integration
    const appId = process.env.ADZUNA_APP_ID;
    const apiKey = process.env.ADZUNA_API_KEY;

    if (!appId || !apiKey) {
      logger.warn('Adzuna credentials not configured');
      return [];
    }

    const country = this.getAdzunaCountryCode(location);
    const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/1`;

    try {
      logger.info(`Calling Adzuna API: ${url} with query="${query}", location="${location}"`);
      
      const response = await axios.get(url, {
        params: {
          app_id: appId,
          app_key: apiKey,
          what: query,
          results_per_page: 50
        },
        timeout: 10000
      });

      logger.info(`Adzuna response: ${response.data.results?.length || 0} jobs`);
      
      if (!response.data.results || response.data.results.length === 0) {
        logger.warn(`Adzuna returned no results for query="${query}" in ${country}`);
        return [];
      }

      return response.data.results.map(job => this.normalizeAdzunaJob(job));
    } catch (error) {
      logger.error(`Adzuna API error: ${error.message}`, {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      return [];
    }
  }

  async fetchFromRemoteOK({ query }) {
    try {
      const response = await axios.get('https://remoteok.com/api', {
        headers: {
          'User-Agent': 'JobSearchAgent/1.0'
        },
        timeout: 10000
      });

      const jobs = response.data.slice(1); // First item is metadata

      // Filter and validate jobs
      return jobs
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
    } catch (error) {
      logger.error(`RemoteOK error: ${error.message}`);
      return [];
    }
  }

  async fetchFromRemotive({ query }) {
    try {
      const response = await axios.get('https://remotive.com/api/remote-jobs', {
        params: {
          search: query,
          limit: 50
        },
        timeout: 10000
      });

      if (!response.data.jobs || response.data.jobs.length === 0) {
        logger.info('Remotive returned no results');
        return [];
      }

      return response.data.jobs
        .filter(job => job.job_type === 'full_time')
        .map(job => this.normalizeRemotiveJob(job))
        .slice(0, 50);
    } catch (error) {
      logger.error(`Remotive error: ${error.message}`);
      return [];
    }
  }

  async fetchFromArbeitnow({ query }) {
    try {
      const response = await axios.get('https://www.arbeitnow.com/api/job-board-api', {
        timeout: 10000
      });

      if (!response.data.data || response.data.data.length === 0) {
        logger.info('Arbeitnow returned no results');
        return [];
      }

      return response.data.data
        .filter(job => {
          if (!job.title || !job.company_name) return false;
          const searchTerms = query.toLowerCase().split(' ');
          const jobText = `${job.title} ${job.description || ''}`.toLowerCase();
          return searchTerms.some(term => jobText.includes(term));
        })
        .map(job => this.normalizeArbeitnowJob(job))
        .slice(0, 50);
    } catch (error) {
      logger.error(`Arbeitnow error: ${error.message}`);
      return [];
    }
  }

  async fetchFromTheMuse({ query, location }) {
    const apiKey = process.env.MUSE_API_KEY;
    
    if (!apiKey) {
      logger.info('The Muse API key not configured - skipping');
      return [];
    }

    try {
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

      if (!response.data.results || response.data.results.length === 0) {
        logger.info('The Muse returned no results');
        return [];
      }

      return response.data.results
        .map(job => this.normalizeMuseJob(job))
        .slice(0, 50);
    } catch (error) {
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
    
    // Generate unique sourceId
    const sourceId = `adzuna-${job.id}`;
    
    return {
      title: job.title,
      company: job.company.display_name,
      location: {
        country: job.location.area[0] || 'Unknown',
        city: job.location.area[2] || '',
        isRemote: job.title.toLowerCase().includes('remote') || 
                  (job.description && job.description.toLowerCase().includes('remote'))
      },
      description: job.description,
      requirements: [],
      techStack: this.extractTechStack(job.description),
      visaSponsorship: {
        available: hasVisa,
        visaTypes: hasVisa ? ['H1B', 'L1'] : [],
        note: hasVisa ? 'Visa sponsorship mentioned in job description' : ''
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: 'USD'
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
        country: job.company_location || 'Remote',
        city: '',
        isRemote: true
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: hasVisa ? ['H1B', 'Work Permit'] : [],
        note: hasVisa ? 'Remote position with visa sponsorship' : 'Remote position'
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: 'USD'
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
    
    return {
      title: job.title,
      company: job.company_name,
      location: {
        country: 'Remote',
        city: job.candidate_required_location || '',
        isRemote: true
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: hasVisa ? ['Various'] : [],
        note: hasVisa ? 'Remote position with visa sponsorship' : 'Remote position - worldwide'
      },
      salary: {
        min: job.salary_min || 0,
        max: job.salary_max || 0,
        currency: 'USD'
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
    
    return {
      title: job.title,
      company: job.company_name,
      location: {
        country: job.location || 'Remote',
        city: '',
        isRemote: job.remote
      },
      description: job.description || '',
      requirements: [],
      techStack: job.tags || [],
      visaSponsorship: {
        available: hasVisa,
        visaTypes: job.location?.includes('Germany') ? ['EU Blue Card', 'Work Permit'] : ['Work Permit'],
        note: hasVisa ? 'Visa sponsorship mentioned' : 'Check with employer'
      },
      salary: {
        min: 0,
        max: 0,
        currency: 'EUR'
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
    
    return {
      title: job.name,
      company: job.company.name,
      location: {
        country: job.locations?.[0]?.name || 'USA',
        city: '',
        isRemote: job.locations?.[0]?.name?.includes('Flexible') || false
      },
      description: job.contents || '',
      requirements: [],
      techStack: this.extractTechStack(job.contents || ''),
      visaSponsorship: {
        available: hasVisa,
        visaTypes: hasVisa ? ['H1B', 'Green Card'] : [],
        note: hasVisa ? 'Visa sponsorship mentioned' : 'US-based position'
      },
      salary: {
        min: 0,
        max: 0,
        currency: 'USD'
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
      'all backgrounds welcome'
    ];

    const lowerText = text.toLowerCase();
    return visaKeywords.some(keyword => lowerText.includes(keyword));
  }

  deduplicateJobs(jobs) {
    const seen = new Map();

    return jobs.filter(job => {
      const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.set(key, true);
      return true;
    });
  }

  async saveJobs(jobs) {
    const savedJobs = [];
    let updated = 0;
    let created = 0;
    let failed = 0;

    for (const jobData of jobs) {
      try {
        // Ensure required fields are present
        if (!jobData.title || !jobData.company) {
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
        } else {
          // Create new job
          const newJob = new Job(jobData);
          await newJob.save();
          savedJobs.push(newJob);
          created++;
        }
      } catch (error) {
        logger.error(`Error saving job "${jobData.title}" from ${jobData.source}: ${error.message}`);
        failed++;
      }
    }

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
}

export default new JobAggregatorService();
