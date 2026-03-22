import axios from 'axios';
import Job from '../models/Job.js';
import logger from '../utils/logger.js';

class JobAggregatorService {
  constructor() {
    this.sources = {
      adzuna: this.fetchFromAdzuna.bind(this),
      remoteok: this.fetchFromRemoteOK.bind(this),
      github: this.fetchFromGitHub.bind(this),
      goScraper: this.fetchFromGoScraper.bind(this)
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

    // Filter for visa sponsorship if required
    const filteredJobs = visaSponsorshipRequired
      ? uniqueJobs.filter(job => job.visaSponsorship?.available)
      : uniqueJobs;

    // Limit results
    const limitedJobs = filteredJobs.slice(0, maxResults);

    // Save to database
    const savedJobs = await this.saveJobs(limitedJobs);

    return {
      totalFound: limitedJobs.length,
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
      const response = await axios.get(url, {
        params: {
          app_id: appId,
          app_key: apiKey,
          what: query,
          where: location,
          results_per_page: 50
        }
      });

      return response.data.results.map(job => this.normalizeAdzunaJob(job));
    } catch (error) {
      logger.error(`Adzuna API error: ${error.message}`);
      return [];
    }
  }

  async fetchFromRemoteOK({ query }) {
    try {
      const response = await axios.get('https://remoteok.com/api', {
        headers: {
          'User-Agent': 'JobSearchAgent/1.0'
        }
      });

      const jobs = response.data.slice(1); // First item is metadata

      return jobs
        .filter(job => {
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
    return {
      title: job.title,
      company: job.company.display_name,
      location: {
        country: job.location.area[0] || 'Unknown',
        city: job.location.area[2] || '',
        isRemote: job.title.toLowerCase().includes('remote')
      },
      description: job.description,
      requirements: [],
      techStack: this.extractTechStack(job.description),
      visaSponsorship: {
        available: this.detectVisaSponsorship(job.description),
        visaTypes: ['H1B'],
        note: ''
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: 'USD'
      },
      applicationUrl: job.redirect_url,
      companyUrl: '',
      source: 'adzuna',
      sourceId: job.id,
      postedDate: new Date(job.created)
    };
  }

  normalizeRemoteOKJob(job) {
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
        available: this.detectVisaSponsorship(job.description || ''),
        visaTypes: ['H1B'],
        note: ''
      },
      salary: {
        min: job.salary_min,
        max: job.salary_max,
        currency: 'USD'
      },
      applicationUrl: job.url || `https://remoteok.com/remote-jobs/${job.id}`,
      companyUrl: job.company_url || '',
      source: 'remoteok',
      sourceId: job.id,
      postedDate: new Date(job.date)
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
    const visaKeywords = [
      'visa sponsorship',
      'h1b',
      'h-1b',
      'work permit',
      'sponsorship available',
      'will sponsor',
      'visa support',
      'relocation assistance'
    ];

    return visaKeywords.some(keyword =>
      text.toLowerCase().includes(keyword.toLowerCase())
    );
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

    for (const jobData of jobs) {
      try {
        const existingJob = await Job.findOne({
          sourceId: jobData.sourceId,
          source: jobData.source
        });

        if (existingJob) {
          // Update existing job
          Object.assign(existingJob, jobData);
          await existingJob.save();
          savedJobs.push(existingJob);
        } else {
          // Create new job
          const newJob = new Job(jobData);
          await newJob.save();
          savedJobs.push(newJob);
        }
      } catch (error) {
        logger.error(`Error saving job: ${error.message}`);
      }
    }

    return savedJobs;
  }

  getAdzunaCountryCode(location) {
    const countryMap = {
      'USA': 'us',
      'UK': 'gb',
      'Canada': 'ca',
      'Australia': 'au',
      'Germany': 'de',
      'Netherlands': 'nl',
      'Singapore': 'sg'
    };

    return countryMap[location] || 'us';
  }
}

export default new JobAggregatorService();
