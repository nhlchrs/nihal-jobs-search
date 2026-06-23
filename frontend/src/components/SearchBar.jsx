import React, { useState } from 'react';
import { Search, MapPin, DollarSign } from 'lucide-react';

const SearchBar = ({ onSearch, loading }) => {
  const [query, setQuery] = useState('Software Developer MERN Stack');
  const [location, setLocation] = useState('USA');
  const [visaSponsorshipRequired, setVisaSponsorshipRequired] = useState(true);
  const [maxResults, setMaxResults] = useState(50);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      query,
      location,
      visaSponsorshipRequired,
      maxResults: parseInt(maxResults),
    });
  };

  const countries = [
    'USA', 'Canada', 'UK', 'Germany', 'Netherlands', 
    'Australia', 'Singapore', 'Ireland', 'Sweden', 'Switzerland', 'France', 'Spain', 'Italy', 'Netherlands', 'Belgium', 'Denmark',
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Search for Jobs</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Job Title/Keywords */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search className="inline mr-2 h-4 w-4" />
              Job Title or Keywords
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Software Developer MERN Stack"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="inline mr-2 h-4 w-4" />
              Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Visa Sponsorship */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="visaSponsorship"
              checked={visaSponsorshipRequired}
              onChange={(e) => setVisaSponsorshipRequired(e.target.checked)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="visaSponsorship" className="ml-2 block text-sm text-gray-700">
              Visa Sponsorship Required
            </label>
          </div>

          {/* Max Results */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="inline mr-2 h-4 w-4" />
              Max Results
            </label>
            <select
              value={maxResults}
              onChange={(e) => setMaxResults(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full bg-primary-600 text-white py-3 px-6 rounded-md font-medium 
            hover:bg-primary-700 transition-colors duration-200 
            ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Searching...
            </span>
          ) : (
            'Search Jobs'
          )}
        </button>
      </form>
    </div>
  );
};

export default SearchBar;
