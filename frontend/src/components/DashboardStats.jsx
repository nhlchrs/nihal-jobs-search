import React from 'react';
import { TrendingUp, Briefcase, MapPin, Heart, CheckCircle, Globe } from 'lucide-react';

const DashboardStats = ({ stats }) => {
  if (!stats) return null;

  const statCards = [
    {
      title: 'Total Jobs',
      value: stats.total || 0,
      icon: Briefcase,
      color: 'bg-blue-500',
    },
    {
      title: 'With Visa Sponsorship',
      value: stats.withVisa || 0,
      icon: Globe,
      color: 'bg-green-500',
    },
    {
      title: 'Remote Positions',
      value: stats.remote || 0,
      icon: MapPin,
      color: 'bg-purple-500',
    },
    {
      title: 'Favorites',
      value: stats.favorites || 0,
      icon: Heart,
      color: 'bg-red-500',
    },
    {
      title: 'Applied',
      value: stats.applied || 0,
      icon: CheckCircle,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
        <TrendingUp className="mr-2" />
        Dashboard Overview
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top Countries */}
      {stats.byCountry && stats.byCountry.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Countries</h3>
          <div className="space-y-3">
            {stats.byCountry.slice(0, 5).map((country, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-700">{country._id}</span>
                <div className="flex items-center">
                  <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                    <div
                      className="h-2 bg-primary-600 rounded-full"
                      style={{
                        width: `${(country.count / stats.total) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-800 min-w-[3rem] text-right">
                    {country.count} jobs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;
