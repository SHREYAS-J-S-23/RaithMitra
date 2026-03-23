import React from 'react';

const StatCard = ({ title, value, icon: Icon, trend, color = 'blue', subtitle }) => {
  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-200'
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600',
      border: 'border-green-200'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-600',
      border: 'border-red-200'
    },
    yellow: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-600',
      border: 'border-yellow-200'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      border: 'border-purple-200'
    }
  };

  const classes = colorClasses[color] || colorClasses.blue;

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${classes.bg}`}>
          <Icon className={`h-6 w-6 ${classes.text}`} />
        </div>
      </div>
      {trend && (
        <div className={`mt-2 pt-2 border-t ${classes.border}`}>
          <p className="text-xs font-medium">
            <span className={classes.text}>{trend}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default StatCard;
