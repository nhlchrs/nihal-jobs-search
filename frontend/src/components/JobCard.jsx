import React from 'react';
import { MapPin, Building2, Calendar, DollarSign, Heart, ExternalLink, CheckCircle, Briefcase } from 'lucide-react';

const JobCard = ({ job, onToggleFavorite, onMarkApplied }) => {
  const formatSalary = (salary) => {
    if (!salary || !salary.min) return 'Not specified';
    const min = salary.min.toLocaleString();
    const max = salary.max ? salary.max.toLocaleString() : '';
    return `${salary.currency} ${min}${max ? ` - ${max}` : ''} / ${salary.period}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">{job.title}</h3>
          <div className="flex items-center text-gray-600 mb-2">
            <Building2 className="h-4 w-4 mr-2" />
            <span className="font-medium">{job.company}</span>
          </div>
        </div>
        <button
          onClick={() => onToggleFavorite(job._id)}
          className={`p-2 rounded-full transition-colors ${
            job.isFavorite 
              ? 'text-red-500 bg-red-50 hover:bg-red-100' 
              : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
          }`}
          title={job.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`h-5 w-5 ${job.isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Location & Remote */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">
          <MapPin className="h-4 w-4 mr-1" />
          {job.location.city ? `${job.location.city}, ` : ''}{job.location.country}
        </span>
        {job.location.isRemote && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">
            Remote
          </span>
        )}
        {job.visaSponsorship?.available && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-700 font-medium">
            ✓ Visa Sponsorship
          </span>
        )}
      </div>

      {/* Tech Stack */}
      {job.techStack && job.techStack.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.techStack.slice(0, 6).map((tech, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs rounded bg-blue-50 text-blue-700 border border-blue-200"
            >
              {tech}
            </span>
          ))}
          {job.techStack.length > 6 && (
            <span className="px-2 py-1 text-xs text-gray-500">
              +{job.techStack.length - 6} more
            </span>
          )}
        </div>
      )}

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
        {job.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            {formatDate(job.postedDate)}
          </span>
          {job.salary && job.salary.min && (
            <span className="flex items-center">
              <DollarSign className="h-4 w-4 mr-1" />
              {job.salary.min.toLocaleString()}+
            </span>
          )}
          <span className="flex items-center">
            <Briefcase className="h-4 w-4 mr-1" />
            {job.source}
          </span>
        </div>

        <div className="flex gap-2">
          {!job.isApplied ? (
            <button
              onClick={() => onMarkApplied(job._id)}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Mark Applied
            </button>
          ) : (
            <span className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-md flex items-center">
              <CheckCircle className="h-4 w-4 mr-1" />
              Applied
            </span>
          )}
          <a
            href={job.applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors flex items-center"
          >
            Apply
            <ExternalLink className="h-4 w-4 ml-1" />
          </a>
        </div>
      </div>

      {/* Match Score */}
      {job.matchScore > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Match Score</span>
            <div className="flex items-center">
              <div className="w-32 h-2 bg-gray-200 rounded-full mr-2">
                <div
                  className="h-2 bg-primary-600 rounded-full"
                  style={{ width: `${job.matchScore}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-primary-600">
                {job.matchScore}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobCard;
