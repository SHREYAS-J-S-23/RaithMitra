import React, { useEffect, useMemo } from 'react';
import { CalendarDays, MapPin, Sun, Leaf, Clock3, BarChart3, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAuthStore } from '../store/authStore';
import { useCropStore } from '../store/cropStore';
import { useFinanceStore } from '../store/financeStore';
import useNotificationStore from '../store/notificationStore';
import useCropStats from '../hooks/useCropStats';
import useCropSync from '../hooks/useCropSync';
import AnimatedNumber from '../components/AnimatedNumber';
import LocationDisplay from '../components/LocationDisplay';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { crops, fetchCrops, syncInProgress } = useCropStore();
  const { transactions, fetchTransactions, getMonthlySummary } = useFinanceStore();
  const { currentLocation, weatherData } = useNotificationStore();

  // Use real-time crop stats hook
  const cropStats = useCropStats();

  // Subscribe to crop changes for real-time sync
  useCropSync();

  useEffect(() => {
    fetchCrops();
    fetchTransactions();
  }, [fetchCrops, fetchTransactions]);

  const activeCrop = useMemo(() => {
    const active = crops.find((c) => c.status === 'active');
    return active?.cropName || crops[0]?.cropName || 'Rice';
  }, [crops]);

  const income = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const projectedProfit = cropStats.profit || Math.max(income - expense, 0);

  const monthly = getMonthlySummary();
  const chartData = monthly.length
    ? monthly.map((m) => ({
        month: m.month.split('-')[1],
        value: Math.max(m.income - m.expense, 0),
      }))
    : [
        { month: 'Oct', value: 1600 },
        { month: 'Nov', value: 1800 },
        { month: 'Dec', value: 1700 },
        { month: 'Jan', value: 2100 },
        { month: 'Feb', value: 2200 },
        { month: 'Mar', value: 2050 },
      ];

  // Calculate harvest date
  const harvestDate = useMemo(() => {
    if (cropStats.primaryCrop?.expectedHarvest) {
      const date = new Date(cropStats.primaryCrop.expectedHarvest);
      const daysLeft = Math.ceil((date - new Date()) / (1000 * 60 * 60 * 24));
      return { 
        date: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        daysLeft: Math.max(daysLeft, 0)
      };
    }
    return { date: '15 May', daysLeft: 42 };
  }, [cropStats.primaryCrop]);

  const location = currentLocation || (user?.district ? `${user.district}, Karnataka` : 'Detecting location...');
  const today = new Date();
  const dateText = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const weatherDays = [
    { day: 'TODAY', icon: weatherData?.weather?.[0]?.main || '☀', temp: weatherData ? `${Math.round(weatherData.main?.temp || 28)}°C` : '28°C', active: true },
    { day: 'MON', icon: '☀', temp: weatherData ? `${Math.round((weatherData.main?.temp || 28) - 1)}°C` : '27°C' },
    { day: 'TUE', icon: '☀', temp: weatherData ? `${Math.round((weatherData.main?.temp || 28) + 1)}°C` : '29°C' },
    { day: 'WED', icon: '☀', temp: weatherData ? `${Math.round((weatherData.main?.temp || 28) - 2)}°C` : '26°C' },
    { day: 'THU', icon: '☀', temp: weatherData ? `${Math.round((weatherData.main?.temp || 28) - 3)}°C` : '25°C' },
    { day: 'FRI', icon: '☀', temp: weatherData ? `${Math.round((weatherData.main?.temp || 28) - 1)}°C` : '28°C' },
  ];

  return (
    <div className="space-y-6 pb-mobile">
      <div className="rounded-3xl border border-[#cfd6dc] bg-white px-8 py-7 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex items-start justify-between gap-5">
          <div>
            <h1 className="text-[42px] leading-tight font-extrabold tracking-tight text-[#171d2a]">
              Good evening, {user?.name || 'Farmer'}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-[#8a92a4]">
              <CalendarDays className="h-4 w-4" />
              {dateText}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 rounded-2xl border border-[#edf0f3] bg-[#fafcfe] px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f8eb] text-[#15a34a]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wide text-[#8a92a4]">YOUR LOCATION</p>
              <p className="text-sm font-semibold text-[#20293a]">{location}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="md:hidden">
        <LocationDisplay />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className={`rounded-3xl border border-[#edf0f3] bg-white p-6 transition-all duration-300 ${syncInProgress ? 'opacity-75' : ''}`}>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#8a92a4]">
            <Sun className="h-4 w-4 text-[#f2b028]" /> TODAY'S WEATHER
          </p>
          <h3 className="text-5xl font-extrabold tracking-tight text-[#192133]">
            {weatherData ? `${Math.round(weatherData.main?.temp || 28)}°C` : '28°C'}
          </h3>
          <p className="mt-2 text-sm font-medium text-[#6f7788]">
            {weatherData ? (weatherData.weather?.[0]?.main || 'Clear') : 'Partly Cloudy'} · {currentLocation || (user?.district || 'Detecting...')}
          </p>
        </div>

        <div className={`rounded-3xl border border-[#d7f0dd] bg-white p-6 transition-all duration-300 ${syncInProgress ? 'opacity-75' : ''}`}>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#8a92a4]">
            <Leaf className="h-4 w-4 text-[#2cb464]" /> ACTIVE CROPS
          </p>
          <h3 className="text-5xl font-extrabold tracking-tight text-[#192133]">
            <AnimatedNumber value={cropStats.activeCropCount} showAnimation={true} />
          </h3>
          <p className="mt-2 text-sm font-semibold text-[#2cb464]">
            {cropStats.totalCrops} total crops planted
          </p>
        </div>

        <div className={`rounded-3xl border border-[#edf0f3] bg-white p-6 transition-all duration-300 ${syncInProgress ? 'opacity-75' : ''}`}>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#8a92a4]">
            <Clock3 className="h-4 w-4 text-[#4f7cff]" /> DAYS TO HARVEST
          </p>
          <h3 className="text-5xl font-extrabold tracking-tight text-[#192133]">
            <AnimatedNumber value={cropStats.daysToHarvest || 42} showAnimation={true} />
            <span className="text-2xl">d</span>
          </h3>
          <p className="mt-2 text-sm font-medium text-[#6f7788]">Est. harvest: {harvestDate.date}</p>
        </div>

        <div className={`rounded-3xl border border-[#edf0f3] bg-white p-6 transition-all duration-300 ${syncInProgress ? 'opacity-75' : ''}`}>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#8a92a4]">
            <BarChart3 className="h-4 w-4 text-[#a16de6]" /> PROJECTED PROFIT
          </p>
          <h3 className="text-4xl font-extrabold tracking-tight text-[#192133]">
            ₹<AnimatedNumber value={projectedProfit} format={(v) => Math.round(v).toLocaleString('en-IN')} showAnimation={true} />
          </h3>
          <p className="mt-2 text-sm font-medium text-[#6f7788]">
            {cropStats.healthyCount} healthy crops
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-[#edf0f3] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[30px] font-extrabold tracking-tight text-[#171d2a]">Yield Forecast</h3>
            <span className="rounded-full bg-[#f3f5f8] px-3 py-1 text-xs font-bold text-[#8b92a4]">6MO</span>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="3 3" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#a0a8b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a0a8b8', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #edf0f3', boxShadow: '0 10px 25px rgba(2,6,23,0.08)' }}
                  labelStyle={{ fontWeight: 700, color: '#1e293b' }}
                />
                <Line type="monotone" dataKey="value" stroke="#2cb464" strokeWidth={4} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-[#edf0f3] bg-white p-6">
          <h3 className="mb-5 text-[30px] font-extrabold tracking-tight text-[#171d2a]">Weather Forecast</h3>
          <div className="grid grid-cols-3 gap-3">
            {weatherDays.map((w) => (
              <div
                key={w.day}
                className={`rounded-2xl px-3 py-3 text-center ${w.active ? 'bg-[#21b05b] text-white' : 'bg-[#f6f8fa] text-[#1d2434]'}`}
              >
                <p className={`text-xs font-bold tracking-wide ${w.active ? 'text-white/80' : 'text-[#8b92a4]'}`}>{w.day}</p>
                <p className="my-1 text-lg">{w.icon}</p>
                <p className="text-lg font-extrabold">{w.temp}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 h-3 rounded-full bg-[#edf7ef]">
            <div className="h-3 w-[72%] rounded-full bg-[#b8e7c9]" />
          </div>
        </div>
      </div>

      {/* Crop Health & Status Section */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#edf0f3] bg-white p-6">
          <h3 className="mb-4 text-[24px] font-extrabold tracking-tight text-[#171d2a]">Crop Health Status</h3>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#20293a]">Healthy</span>
                <span className="text-lg font-bold text-[#15a34a]">
                  <AnimatedNumber value={cropStats.healthyCount} showAnimation={true} />
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#ecf7f0]">
                <div 
                  className="h-2 rounded-full bg-[#15a34a] transition-all duration-500"
                  style={{ width: cropStats.healthStats.total > 0 ? `${(cropStats.healthyCount / cropStats.healthStats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#20293a]">Fair</span>
                <span className="text-lg font-bold text-[#f59e0b]">
                  <AnimatedNumber value={cropStats.fairCount} showAnimation={true} />
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#fef3e2]">
                <div 
                  className="h-2 rounded-full bg-[#f59e0b] transition-all duration-500"
                  style={{ width: cropStats.healthStats.total > 0 ? `${(cropStats.fairCount / cropStats.healthStats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#20293a]">Poor</span>
                <span className="text-lg font-bold text-[#ef4444]">
                  <AnimatedNumber value={cropStats.poorCount} showAnimation={true} />
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#fee2e2]">
                <div 
                  className="h-2 rounded-full bg-[#ef4444] transition-all duration-500"
                  style={{ width: cropStats.healthStats.total > 0 ? `${(cropStats.poorCount / cropStats.healthStats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#edf0f3] bg-white p-6">
          <h3 className="mb-4 text-[24px] font-extrabold tracking-tight text-[#171d2a]">Harvest Timeline</h3>
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-[#d7f0dd] bg-[#f0fdf5] p-4">
              <p className="text-xs font-bold tracking-wide text-[#15a34a]">READY FOR HARVEST</p>
              <p className="mt-2 text-3xl font-extrabold text-[#171d2a]">
                <AnimatedNumber value={cropStats.readyForHarvestCount} showAnimation={true} />
              </p>
              <p className="mt-1 text-sm text-[#6f7788]">Ready within 7 days</p>
            </div>

            <div className="rounded-2xl border-2 border-[#fef3c7] bg-[#fffbeb] p-4">
              <p className="text-xs font-bold tracking-wide text-[#f59e0b]">UPCOMING HARVEST</p>
              <p className="mt-2 text-3xl font-extrabold text-[#171d2a]">
                <AnimatedNumber value={cropStats.upcomingHarvestCount} showAnimation={true} />
              </p>
              <p className="mt-1 text-sm text-[#6f7788]">Harvesting after 7 days</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#edf0f3] bg-white p-6">
          <h3 className="mb-4 text-[24px] font-extrabold tracking-tight text-[#171d2a]">Farm Overview</h3>
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#f8fafc] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#6f7788]">Total Area</span>
                <span className="text-2xl font-bold text-[#171d2a]">
                  <AnimatedNumber value={cropStats.totalArea} format={(v) => v.toFixed(2)} showAnimation={true} />
                </span>
              </div>
              <p className="mt-1 text-xs text-[#8a92a4]">acres</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#6f7788]">Expected Yield</span>
                <span className="text-2xl font-bold text-[#171d2a]">
                  <AnimatedNumber value={cropStats.totalExpectedYield} format={(v) => Math.round(v)} showAnimation={true} />
                </span>
              </div>
              <p className="mt-1 text-xs text-[#8a92a4]">kg</p>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#6f7788]">Total Income</span>
                <span className="text-2xl font-bold text-[#15a34a]">
                  ₹<AnimatedNumber value={cropStats.totalIncome} format={(v) => Math.round(v).toLocaleString('en-IN')} showAnimation={true} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
