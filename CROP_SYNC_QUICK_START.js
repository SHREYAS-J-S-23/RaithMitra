/**
 * QUICK START GUIDE - Crop Data Sync System
 * 
 * Copy-paste ready examples for using the new system
 */

// ============================================
// EXAMPLE 1: Basic Dashboard Usage (Current)
// ============================================

import React, { useEffect, useMemo } from 'react';
import { useCropStore } from '../store/cropStore';
import useCropStats from '../hooks/useCropStats';
import useCropSync from '../hooks/useCropSync';
import AnimatedNumber from '../components/AnimatedNumber';

const Dashboard = () => {
  const { crops, fetchCrops, syncInProgress } = useCropStore();
  const cropStats = useCropStats();  // ← Get all stats in real-time
  
  useCropSync();  // ← Subscribe to crop changes (auto re-render)

  useEffect(() => {
    fetchCrops();
  }, [fetchCrops]);

  return (
    <div className="space-y-6">
      {/* Basic Stat Display */}
      <div>
        <h2>Active Crops</h2>
        {/* Shows number with smooth animation */}
        <AnimatedNumber value={cropStats.activeCropCount} />
      </div>

      {/* Health Status */}
      <div>
        <h2>Crop Health</h2>
        <p>Healthy: <AnimatedNumber value={cropStats.healthyCount} /></p>
        <p>Fair: <AnimatedNumber value={cropStats.fairCount} /></p>
        <p>Poor: <AnimatedNumber value={cropStats.poorCount} /></p>
      </div>

      {/* Financial Summary */}
      <div>
        <h2>Farm Finance</h2>
        <p>
          Income: ₹
          <AnimatedNumber 
            value={cropStats.totalIncome}
            format={(v) => Math.round(v).toLocaleString('en-IN')}
          />
        </p>
        <p>
          Profit: ₹
          <AnimatedNumber 
            value={cropStats.profit}
            format={(v) => Math.round(v).toLocaleString('en-IN')}
          />
        </p>
      </div>

      {/* Harvest Info */}
      <div>
        <h2>Harvest Status</h2>
        <p>Ready: <AnimatedNumber value={cropStats.readyForHarvestCount} /> crops</p>
        <p>Upcoming: <AnimatedNumber value={cropStats.upcomingHarvestCount} /> crops</p>
        <p>Days to next harvest: <AnimatedNumber value={cropStats.daysToHarvest || 0} /></p>
      </div>
    </div>
  );
};

export default Dashboard;

// ============================================
// EXAMPLE 2: Using AnimatedNumber Alone
// ============================================

import AnimatedNumber from '../components/AnimatedNumber';

// Simple usage
<AnimatedNumber value={42} />  // Displays "42" with animation


// With custom format
<AnimatedNumber 
  value={1000}
  format={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
/>  // Displays "₹1,000" with animation


// Disable animation for large lists
<div>
  {crops.map(crop => (
    <div key={crop.id}>
      <span>{crop.name}: </span>
      <AnimatedNumber 
        value={crop.area}
        showAnimation={false}  // Prevent animation spam on lists
      />
    </div>
  ))}
</div>

// ============================================
// EXAMPLE 3: Using useCropStats Hook
// ============================================

import { useCropStats } from '../hooks/useCropStats';

const MyComponent = () => {
  // Get all crop statistics
  const cropStats = useCropStats();

  // Stats update automatically when crops change
  return (
    <div>
      <h1>Total Crops: {cropStats.totalCrops}</h1>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h2>Status Breakdown</h2>
          <p>Active: {cropStats.activeCropCount}</p>
          <p>Harvested: {cropStats.harvestedCount}</p>
          <p>Planning: {cropStats.planningCount}</p>
        </div>

        <div>
          <h2>Health Stats</h2>
          <p>Healthy: {cropStats.healthyCount}</p>
          <p>Fair: {cropStats.fairCount}</p>
          <p>Poor: {cropStats.poorCount}</p>
        </div>

        <div>
          <h2>Financial</h2>
          <p>Income: ₹{cropStats.totalIncome.toLocaleString('en-IN')}</p>
          <p>Expenses: ₹{cropStats.totalExpenses.toLocaleString('en-IN')}</p>
          <p>Profit: ₹{cropStats.profit.toLocaleString('en-IN')}</p>
        </div>

        <div>
          <h2>Features</h2>
          <p>Area: {cropStats.totalArea.toFixed(2)} acres</p>
          <p>Expected Yield: {cropStats.totalExpectedYield.toFixed(0)} kg</p>
          <p>Days to Harvest: {cropStats.daysToHarvest || 'N/A'}</p>
        </div>
      </div>

      {/* Extract specific stat data */}
      <div>
        <h2>Primary Crop: {cropStats.primaryCrop?.cropName || 'None'}</h2>
        {cropStats.primaryCrop && (
          <p>Health: {cropStats.primaryCrop.healthStatus}</p>
        )}
      </div>

      {/* Ready vs Upcoming */}
      <div>
        <h2>Harvest Timeline</h2>
        <p>Ready for Harvest: {cropStats.readyForHarvestCount}</p>
        <p>Upcoming: {cropStats.upcomingHarvestCount}</p>
      </div>
    </div>
  );
};

// ============================================
// EXAMPLE 4: Using useCropSync Hook
// ============================================

import { useCropSync } from '../hooks/useCropSync';

const CropMonitor = () => {
  const { crops } = useCropStore();

  // Simple subscription - re-renders on any crop change
  useCropSync();

  return (
    <div>
      {/* This automatically updates when crops change */}
      <p>Crops in database: {crops.length}</p>
    </div>
  );
};

// With callback
const CropChangeLogger = () => {
  useCropSync((updatedCrops) => {
    console.log('Crops changed:', updatedCrops);
    // Could log to analytics here
  });

  return <div>Monitoring crops...</div>;
};

// ============================================
// EXAMPLE 5: DashboardStatCard Usage
// ============================================

import DashboardStatCard from '../components/DashboardStatCard';
import { Leaf, Droplets, TrendingUp } from 'lucide-react';

const StatsDemo = () => {
  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Basic card */}
      <DashboardStatCard
        icon={Leaf}
        title="Active Crops"
        value={5}
      />

      {/* Card with subtext */}
      <DashboardStatCard
        icon={Droplets}
        title="Irrigation Status"
        value={3}
        subtext="Crops need water"
        color="warning"
      />

      {/* Card with trend */}
      <DashboardStatCard
        icon={TrendingUp}
        title="Monthly Growth"
        value={24}
        trend="up"
        trendPercentage={12}
        color="success"
      />

      {/* Vertical layout */}
      <DashboardStatCard
        icon={Leaf}
        title="Total Crops"
        value={12}
        layout="vertical"
        size="lg"
      />

      {/* With loading state */}
      <DashboardStatCard
        icon={Leaf}
        title="Syncing..."
        loading={true}
      />
    </div>
  );
};

// ============================================
// EXAMPLE 6: Real-Time Update Pattern
// ============================================

import { useCropStore } from '../store/cropStore';
import useCropStats from '../hooks/useCropStats';
import useCropSync from '../hooks/useCropSync';

const RealTimeExample = () => {
  const { addCrop } = useCropStore();
  const cropStats = useCropStats();
  
  useCropSync();  // Enable real-time updates

  const handleAddCrop = async () => {
    try {
      await addCrop({
        cropName: 'Tomato',
        cropType: 'vegetable',
        area: 0.5,
        expectedYield: 2000,
        healthStatus: 'healthy',
        expectedHarvestDate: new Date(Date.now() + 60*24*60*60*1000), // 60 days
      });
      // UI updates automatically - no manual state management needed!
    } catch (error) {
      console.error('Failed to add crop:', error);
    }
  };

  return (
    <div>
      <h1>Total Crops: {cropStats.totalCrops}</h1>
      <button onClick={handleAddCrop}>Add Crop</button>
      
      {/* This updates instantly when crop is added */}
      <p>Active: {cropStats.activeCropCount}</p>
      <p>Days to Harvest: {cropStats.daysToHarvest}</p>
    </div>
  );
};

// ============================================
// EXAMPLE 7: Conditional Rendering Based on Stats
// ============================================

import useCropStats from '../hooks/useCropStats';
import useCropSync from '../hooks/useCropSync';

const ConditionalDashboard = () => {
  const cropStats = useCropStats();
  useCropSync();

  return (
    <div>
      {/* Show message if no crops */}
      {cropStats.totalCrops === 0 ? (
        <p className="text-gray-500">No crops planted yet. Add your first crop!</p>
      ) : (
        <div>
          {/* Show warning if many crops are unhealthy */}
          {cropStats.poorCount > 2 && (
            <div className="bg-red-100 p-4 rounded">
              ⚠️ {cropStats.poorCount} crops need attention!
            </div>
          )}

          {/* Show success if all healthy */}
          {cropStats.healthyCount === cropStats.totalCrops && (
            <div className="bg-green-100 p-4 rounded">
              ✅ All crops are healthy!
            </div>
          )}

          {/* Show harvest warning */}
          {cropStats.readyForHarvestCount > 0 && (
            <div className="bg-yellow-100 p-4 rounded">
              🌾 {cropStats.readyForHarvestCount} crops are ready for harvest!
            </div>
          )}

          {/* Show profit/loss */}
          <div className={cropStats.profit > 0 ? 'text-green-600' : 'text-red-600'}>
            {cropStats.profit > 0 ? '💰' : '📉'} 
            {' '}₹{Math.round(cropStats.profit).toLocaleString('en-IN')}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// EXAMPLE 8: Progress Bars for Health Stats
// ============================================

import useCropStats from '../hooks/useCropStats';

const HealthProgressBars = () => {
  const cropStats = useCropStats();
  const total = cropStats.healthStats.total || 1;

  const healthyPercent = (cropStats.healthyCount / total) * 100;
  const fairPercent = (cropStats.fairCount / total) * 100;
  const poorPercent = (cropStats.poorCount / total) * 100;

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between mb-1">
          <span>Healthy</span>
          <span>{cropStats.healthyCount}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div 
            className="h-2 bg-green-500 rounded-full transition-all"
            style={{ width: `${healthyPercent}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between mb-1">
          <span>Fair</span>
          <span>{cropStats.fairCount}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div 
            className="h-2 bg-yellow-500 rounded-full transition-all"
            style={{ width: `${fairPercent}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between mb-1">
          <span>Poor</span>
          <span>{cropStats.poorCount}</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div 
            className="h-2 bg-red-500 rounded-full transition-all"
            style={{ width: `${poorPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================
// EXAMPLE 9: Error Handling
// ============================================

import { useCropStore } from '../store/cropStore';
import useCropStats from '../hooks/useCropStats';

const ErrorHandlingExample = () => {
  const { syncInProgress, error, addCrop } = useCropStore();
  const cropStats = useCropStats();

  const handleAddWithErrorHandling = async () => {
    try {
      await addCrop({ /* crop data */ });
    } catch (err) {
      console.error('Failed:', err.message);
    }
  };

  return (
    <div>
      {syncInProgress && (
        <div className="opacity-50 pointer-events-none">
          Syncing... {cropStats.totalCrops}
        </div>
      )}

      {error && (
        <div className="bg-red-100 p-4 rounded text-red-700">
          Error: {error}
        </div>
      )}

      <button 
        onClick={handleAddWithErrorHandling}
        disabled={syncInProgress}
      >
        {syncInProgress ? 'Adding...' : 'Add Crop'}
      </button>
    </div>
  );
};

// ============================================
// EXAMPLE 10: Complete Dashboard Integration
// ============================================

import React, { useEffect } from 'react';
import { useCropStore } from '../store/cropStore';
import useCropStats from '../hooks/useCropStats';
import useCropSync from '../hooks/useCropSync';
import AnimatedNumber from '../components/AnimatedNumber';
import DashboardStatCard from '../components/DashboardStatCard';
import { 
  Leaf, 
  Heart, 
  TrendingUp, 
  Calendar,
  AlertTriangle 
} from 'lucide-react';

const CompleteDashboard = () => {
  const { fetchCrops, syncInProgress } = useCropStore();
  const cropStats = useCropStats();
  
  // Enable real-time sync
  useCropSync();

  useEffect(() => {
    fetchCrops();
  }, [fetchCrops]);

  return (
    <main className="space-y-6 p-6">
      {/* Title */}
      <h1 className="text-3xl font-bold">Farm Dashboard</h1>

      {/* Main Stats (4 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          icon={Leaf}
          title="Total Crops"
          value={cropStats.totalCrops}
          subtext="crops planted"
        />

        <DashboardStatCard
          icon={Heart}
          title="Crop Health"
          value={cropStats.healthyCount}
          subtext={`${cropStats.healthyCount} healthy`}
          color="success"
        />

        <DashboardStatCard
          icon={Calendar}
          title="Days to Harvest"
          value={cropStats.daysToHarvest || 0}
          subtext="minimum days"
          color="warning"
        />

        <DashboardStatCard
          icon={TrendingUp}
          title="Projected Profit"
          value={cropStats.profit}
          subtext={`₹${Math.round(cropStats.profit).toLocaleString('en-IN')}`}
          color="success"
        />
      </div>

      {/* Health Breakdown (3 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DashboardStatCard
          icon={Leaf}
          title="Healthy"
          value={cropStats.healthyCount}
          color="success"
          layout="vertical"
        />

        <DashboardStatCard
          icon={AlertTriangle}
          title="Fair"
          value={cropStats.fairCount}
          color="warning"
          layout="vertical"
        />

        <DashboardStatCard
          icon={AlertTriangle}
          title="Poor"
          value={cropStats.poorCount}
          color="danger"
          layout="vertical"
        />
      </div>

      {/* Financial Summary */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Financial Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-gray-600">Total Income</p>
            <p className="text-2xl font-bold">
              ₹<AnimatedNumber 
                value={cropStats.totalIncome}
                format={(v) => Math.round(v).toLocaleString('en-IN')}
              />
            </p>
          </div>

          <div>
            <p className="text-gray-600">Total Expenses</p>
            <p className="text-2xl font-bold">
              ₹<AnimatedNumber 
                value={cropStats.totalExpenses}
                format={(v) => Math.round(v).toLocaleString('en-IN')}
              />
            </p>
          </div>

          <div>
            <p className="text-gray-600">Net Profit</p>
            <p className={`text-2xl font-bold ${cropStats.profit > 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₹<AnimatedNumber 
                value={cropStats.profit}
                format={(v) => Math.round(v).toLocaleString('en-IN')}
              />
            </p>
          </div>
        </div>
      </div>

      {/* Loading Indicator */}
      {syncInProgress && (
        <div className="bg-blue-100 p-4 rounded text-blue-700">
          ⟳ Syncing farm data...
        </div>
      )}
    </main>
  );
};

export default CompleteDashboard;

// ============================================
// KEY TAKEAWAYS
// ============================================

/*
1. useCropStats() provides all metrics automatically
2. useCropSync() enables real-time updates
3. AnimatedNumber makes numbers feel smooth
4. DashboardStatCard provides beautiful stat displays
5. No manual state management needed - everything is reactive!
6. Add crops in CropManager → Dashboard updates instantly
7. Zero page refresh required
8. All features work together seamlessly

Quick Copy-Paste Pattern:
--------
const Dashboard = () => {
  const { fetchCrops } = useCropStore();
  const cropStats = useCropStats();
  useCropSync();
  
  useEffect(() => fetchCrops(), [fetchCrops]);
  
  return (
    <div>
      <h1>{cropStats.totalCrops} Crops</h1>
      <p><AnimatedNumber value={cropStats.profit} /></p>
    </div>
  );
};
--------
*/
