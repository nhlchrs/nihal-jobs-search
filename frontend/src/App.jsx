import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import JobCard from './components/JobCard';
import DashboardStats from './components/DashboardStats';
import { jobService } from './services/api';
import { AlertCircle, Briefcase, Filter } from 'lucide-react';

function App() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [searchStats, setSearchStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    visaSponsorship: true,
    isRemote: false,
  });

  useEffect(() => {
    loadStats();
    loadJobs();
  }, []);

  const loadStats = async () => {
    try {
      const response = await jobService.getStats();
      if (response.success) {
        setStats(response.stats);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const loadJobs = async () => {
    try {
      setLoading(true);
      const response = await jobService.getJobs({
        limit: 20,
        sort: '-postedDate',
        ...filters,
      });
      if (response.success) {
        setJobs(response.jobs);
      }
    } catch (err) {
      setError('Error loading jobs. Please try again.');
      console.error('Error loading jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchParams) => {
    try {
      setLoading(true);
      setError(null);
      const response = await jobService.searchJobs(searchParams);
      
      if (response.success) {
        setJobs(response.jobs);
        setSearchStats({
          totalFound: response.totalFound,
          uniqueJobs: response.uniqueJobs,
          afterFilters: response.afterFilters,
          saved: response.saved,
          message: response.message
        });
        await loadStats(); // Refresh stats after search
        
        if (response.jobs.length === 0) {
          setError('No jobs found matching your criteria. Try adjusting your search or disabling visa sponsorship filter.');
        }
      }
    } catch (err) {
      setError('Error searching jobs. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (jobId) => {
    try {
      const response = await jobService.toggleFavorite(jobId);
      if (response.success) {
        setJobs(jobs.map(job => 
          job._id === jobId ? response.job : job
        ));
        await loadStats();
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleMarkApplied = async (jobId) => {
    try {
      const response = await jobService.markAsApplied(jobId);
      if (response.success) {
        setJobs(jobs.map(job => 
          job._id === jobId ? response.job : job
        ));
        await loadStats();
      }
    } catch (err) {
      console.error('Error marking as applied:', err);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  const filteredJobs = jobs.filter(job => {
    if (filters.visaSponsorship && !job.visaSponsorship?.available) return false;
    if (filters.isRemote && !job.location.isRemote) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold flex items-center">
            <Briefcase className="mr-3" size={32} />
            Job Search Agent - Visa Sponsorship Finder
          </h1>
          <p className="text-primary-100 mt-2">
            Find your dream international software developer position with visa sponsorship
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Dashboard */}
        <DashboardStats stats={stats} />

        {/* Search Bar */}
        <SearchBar onSearch={handleSearch} loading={loading} />

        {/* Search Results Info */}
        {searchStats && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <AlertCircle className="text-blue-500 mr-3 mt-0.5" size={20} />
              <div className="flex-1">
                <h3 className="text-blue-800 font-medium mb-1">Search Results</h3>
                <p className="text-blue-700 text-sm mb-2">{searchStats.message}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-blue-600">Total Found:</span>
                    <span className="ml-2 font-semibold text-blue-900">{searchStats.totalFound}</span>
                  </div>
                  <div>
                    <span className="text-blue-600">Unique:</span>
                    <span className="ml-2 font-semibold text-blue-900">{searchStats.uniqueJobs}</span>
                  </div>
                  <div>
                    <span className="text-blue-600">After Filters:</span>
                    <span className="ml-2 font-semibold text-blue-900">{searchStats.afterFilters}</span>
                  </div>
                  <div>
                    <span className="text-blue-600">Displayed:</span>
                    <span className="ml-2 font-semibold text-blue-900">{searchStats.saved}</span>
                  </div>
                </div>
                {searchStats.afterFilters < searchStats.uniqueJobs && (
                  <p className="text-blue-600 text-xs mt-2">
                    💡 Tip: {searchStats.uniqueJobs - searchStats.afterFilters} jobs filtered out due to visa sponsorship requirement. 
                    Uncheck "Visa Sponsorship Required" to see all jobs.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex items-center mb-3">
            <Filter className="mr-2" size={20} />
            <h3 className="font-semibold text-gray-800">Filters</h3>
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.visaSponsorship}
                onChange={(e) => handleFilterChange('visaSponsorship', e.target.checked)}
                className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">Visa Sponsorship Only</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.isRemote}
                onChange={(e) => handleFilterChange('isRemote', e.target.checked)}
                className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">Remote Only</span>
            </label>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start">
            <AlertCircle className="text-red-500 mr-3 mt-0.5" size={20} />
            <div>
              <h3 className="text-red-800 font-medium">Error</h3>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="ml-4 text-gray-600">Searching for jobs...</p>
          </div>
        )}

        {/* Job Results */}
        {!loading && filteredJobs.length > 0 && (
          <>
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                {filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'} Found
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onToggleFavorite={handleToggleFavorite}
                  onMarkApplied={handleMarkApplied}
                />
              ))}
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && filteredJobs.length === 0 && !error && (
          <div className="text-center py-12">
            <Briefcase className="mx-auto text-gray-400 mb-4" size={64} />
            <h3 className="text-xl font-medium text-gray-800 mb-2">No jobs yet</h3>
            <p className="text-gray-600">
              Start searching to find your perfect international opportunity!
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            Job Search Agent - Find international opportunities with visa sponsorship
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Built with Node.js, React, Go, and MongoDB
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
