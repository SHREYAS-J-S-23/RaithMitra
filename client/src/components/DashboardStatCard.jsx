import React from 'react';
import { LucideIcon } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

/**
 * Reusable Dashboard Stat Card Component
 * Shows a stat with icon, title, value, and optional trend
 */
const DashboardStatCard = ({
  icon: Icon,
  title,
  value = 0,
  subtext,
  color = 'primary',
  trend,
  trendPercentage,
  loading = false,
  onClick,
  layout = 'horizontal', // 'horizontal' or 'vertical'
  size = 'md', // 'sm', 'md', 'lg'
  format = (v) => Math.round(v),
  showAnimation = true,
}) => {
  const colorClasses = {
    primary: 'from-primary/10 to-primary/5 border-primary/20 text-primary',
    success: 'from-green-500/10 to-green-500/5 border-green-500/20 text-green-600',
    warning: 'from-yellow-500/10 to-yellow-500/5 border-yellow-500/20 text-yellow-600',
    danger: 'from-red-500/10 to-red-500/5 border-red-500/20 text-red-600',
    info: 'from-blue-500/10 to-blue-500/5 border-blue-500/20 text-blue-600',
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  const iconSizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const valueSizeClasses = {
    sm: 'text-2xl',
    md: 'text-3xl',
    lg: 'text-4xl',
  };

  const titleSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  if (loading) {
    return (
      <div
        className={`bg-gradient-to-br ${colorClasses[color]} border rounded-lg ${sizeClasses[size]} animate-pulse`}
      >
        <div className="space-y-2">
          <div className="h-4 bg-current opacity-20 rounded w-20"></div>
          <div className="h-8 bg-current opacity-20 rounded w-16"></div>
        </div>
      </div>
    );
  }

  // Horizontal Layout
  if (layout === 'horizontal') {
    return (
      <div
        onClick={onClick}
        className={`bg-gradient-to-br ${colorClasses[color]} border rounded-lg ${sizeClasses[size]} cursor-${onClick ? 'pointer' : 'default'} hover:shadow-lg transition-all duration-300 backdrop-blur-sm`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <p className={`${titleSizeClasses[size]} text-gray-600 font-medium mb-1 truncate`}>
              {title}
            </p>
            <div className="flex items-baseline gap-2">
              <p className={`${valueSizeClasses[size]} font-bold text-gray-900`}>
                <AnimatedNumber 
                  value={value} 
                  format={format}
                  showAnimation={showAnimation}
                />
              </p>
              {trendPercentage && (
                <span
                  className={`text-xs font-semibold ${
                    trend === 'up'
                      ? 'text-green-600'
                      : trend === 'down'
                      ? 'text-red-600'
                      : 'text-gray-600'
                  }`}
                >
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendPercentage}%
                </span>
              )}
            </div>
            {subtext && (
              <p className="text-xs text-gray-500 mt-1">{subtext}</p>
            )}
          </div>
          <div className={`${iconSizeClasses[size]} opacity-80 flex-shrink-0`}>
            <Icon className="w-full h-full" strokeWidth={1.5} />
          </div>
        </div>
      </div>
    );
  }

  // Vertical Layout
  return (
    <div
      onClick={onClick}
      className={`bg-gradient-to-br ${colorClasses[color]} border rounded-lg ${sizeClasses[size]} cursor-${onClick ? 'pointer' : 'default'} hover:shadow-lg transition-all duration-300 backdrop-blur-sm`}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <div className={`${iconSizeClasses[size]} opacity-80`}>
          <Icon className="w-full h-full" strokeWidth={1.5} />
        </div>
        <p className={`${titleSizeClasses[size]} text-gray-600 font-medium`}>
          {title}
        </p>
        <div className="flex items-baseline gap-2 justify-center">
          <p className={`${valueSizeClasses[size]} font-bold text-gray-900`}>
            <AnimatedNumber 
              value={value} 
              format={format}
              showAnimation={showAnimation}
            />
          </p>
          {trendPercentage && (
            <span
              className={`text-xs font-semibold ${
                trend === 'up'
                  ? 'text-green-600'
                  : trend === 'down'
                  ? 'text-red-600'
                  : 'text-gray-600'
              }`}
            >
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendPercentage}%
            </span>
          )}
        </div>
        {subtext && (
          <p className="text-xs text-gray-500">{subtext}</p>
        )}
      </div>
    </div>
  );
};

export default DashboardStatCard;
