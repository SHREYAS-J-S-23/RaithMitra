import { useMemo, useCallback } from 'react';
import { useCropStore } from '../store/cropStore';

/**
 * Hook to compute real-time crop statistics for dashboard
 * Automatically updates whenever crops change
 */
export const useCropStats = () => {
  const {
    getTotalCrops,
    getActiveCount,
    getHarvestedCount,
    getPlanningCount,
    getReadyForHarvest,
    getUpcomingHarvest,
    getDaysToHarvest,
    getTotalIncome,
    getTotalExpenses,
    getTotalArea,
    getTotalExpectedYield,
    getHealthStats,
    getActiveCrops,
    crops,
  } = useCropStore();

  const stats = useMemo(() => {
    const activeCrops = getActiveCrops();
    const readyForHarvest = getReadyForHarvest();
    const upcomingHarvest = getUpcomingHarvest();
    const daysToHarvest = getDaysToHarvest();
    const totalIncome = getTotalIncome();
    const totalExpenses = getTotalExpenses();
    const profit = Math.max(totalIncome - totalExpenses, 0);
    const rawHealthStats = getHealthStats();
    
    const healthStats = {
      healthy: rawHealthStats.healthy || 0,
      fair: rawHealthStats.fair || 0,
      poor: rawHealthStats.poor || 0,
      total: (rawHealthStats.healthy || 0) + (rawHealthStats.fair || 0) + (rawHealthStats.poor || 0),
    };

    return {
      // Counts
      totalCrops: getTotalCrops(),
      activeCropCount: getActiveCount(),
      harvestedCount: getHarvestedCount(),
      planningCount: getPlanningCount(),
      readyForHarvestCount: readyForHarvest.length,
      upcomingHarvestCount: upcomingHarvest.length,

      // Details
      readyForHarvest,
      upcomingHarvest,
      daysToHarvest,
      activeCrops,

      // Financial
      totalIncome,
      totalExpenses,
      profit,
      profitPercentage: totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(1) : 0,

      // Area & Yield
      totalArea: getTotalArea(),
      totalExpectedYield: getTotalExpectedYield(),

      // Health
      healthStats,
      healthyCount: healthStats.healthy,
      fairCount: healthStats.fair,
      poorCount: healthStats.poor,

      // Primary crop
      primaryCrop: activeCrops.length > 0 ? activeCrops[0] : null,
    };
  }, [crops, getActiveCrops, getActiveCount, getHarvestedCount, getPlanningCount, getReadyForHarvest, getUpcomingHarvest, getDaysToHarvest, getTotalIncome, getTotalExpenses, getTotalArea, getTotalExpectedYield, getHealthStats, getTotalCrops]);

  return stats;
};

export default useCropStats;
