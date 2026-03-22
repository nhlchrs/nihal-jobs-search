import Job from '../models/Job.js';
import jobAggregatorService from '../services/jobAggregator.js';
import logger from '../utils/logger.js';

export const searchJobs = async (req, res) => {
  try {
    const searchParams = {
      query: req.body.query || 'Software Developer MERN Stack',
      location: req.body.location || 'USA',
      visaSponsorshipRequired: req.body.visaSponsorshipRequired !== false,
      maxResults: req.body.maxResults || 50
    };

    logger.info('Job search request', searchParams);

    const result = await jobAggregatorService.aggregateJobs(searchParams);

    res.json({
      success: true,
      message: `Found ${result.saved} jobs (${result.afterFilters} after filters, ${result.uniqueJobs} unique from ${result.totalFound} total)`,
      totalFound: result.totalFound,
      uniqueJobs: result.uniqueJobs,
      afterFilters: result.afterFilters,
      saved: result.saved,
      jobs: result.jobs,
      sources: result.sources,
      errors: result.errors
    });
  } catch (error) {
    logger.error('Search jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching jobs',
      error: error.message
    });
  }
};

export const getJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sort = '-postedDate',
      visaSponsorship,
      country,
      techStack,
      minSalary,
      isRemote,
      experienceLevel
    } = req.query;

    const query = {};

    if (visaSponsorship === 'true') {
      query['visaSponsorship.available'] = true;
    }

    if (country) {
      query['location.country'] = country;
    }

    if (techStack) {
      query.techStack = { $in: techStack.split(',') };
    }

    if (minSalary) {
      query['salary.min'] = { $gte: parseInt(minSalary) };
    }

    if (isRemote === 'true') {
      query['location.isRemote'] = true;
    }

    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    const skip = (page - 1) * limit;

    const jobs = await Job.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      job
    });
  } catch (error) {
    logger.error('Get job by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message
    });
  }
};

export const toggleFavorite = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    job.isFavorite = !job.isFavorite;
    await job.save();

    res.json({
      success: true,
      job
    });
  } catch (error) {
    logger.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating job',
      error: error.message
    });
  }
};

export const markAsApplied = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    job.isApplied = true;
    job.applicationDate = new Date();
    job.status = 'applied';
    job.notes = req.body.notes || '';

    await job.save();

    res.json({
      success: true,
      job
    });
  } catch (error) {
    logger.error('Mark as applied error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating job',
      error: error.message
    });
  }
};

export const getStats = async (req, res) => {
  try {
    const stats = await Job.aggregate([
      {
        $facet: {
          totalJobs: [{ $count: 'count' }],
          withVisa: [
            { $match: { 'visaSponsorship.available': true } },
            { $count: 'count' }
          ],
          byCountry: [
            { $group: { _id: '$location.country', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
          ],
          bySource: [
            { $group: { _id: '$source', count: { $sum: 1 } } }
          ],
          remote: [
            { $match: { 'location.isRemote': true } },
            { $count: 'count' }
          ],
          applied: [
            { $match: { isApplied: true } },
            { $count: 'count' }
          ],
          favorites: [
            { $match: { isFavorite: true } },
            { $count: 'count' }
          ]
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        total: stats[0].totalJobs[0]?.count || 0,
        withVisa: stats[0].withVisa[0]?.count || 0,
        byCountry: stats[0].byCountry,
        bySource: stats[0].bySource,
        remote: stats[0].remote[0]?.count || 0,
        applied: stats[0].applied[0]?.count || 0,
        favorites: stats[0].favorites[0]?.count || 0
      }
    });
  } catch (error) {
    logger.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

export const exportJobs = async (req, res) => {
  try {
    const { format = 'json', filters } = req.body;

    const query = filters || {};
    const jobs = await Job.find(query).lean();

    if (format === 'csv') {
      // Convert to CSV
      const fields = ['title', 'company', 'location.country', 'location.city', 
                     'visaSponsorship.available', 'salary.min', 'salary.max', 
                     'applicationUrl', 'postedDate'];
      
      const csv = [
        fields.join(','),
        ...jobs.map(job => fields.map(field => {
          const value = field.split('.').reduce((obj, key) => obj?.[key], job);
          return `"${value || ''}"`;
        }).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=jobs.csv');
      res.send(csv);
    } else {
      res.json({
        success: true,
        jobs
      });
    }
  } catch (error) {
    logger.error('Export jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting jobs',
      error: error.message
    });
  }
};
