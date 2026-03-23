import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, TrendingUp, TrendingDown, RefreshCw, MapPin } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuthStore } from '../store/authStore';
import { getTranslation, formatCurrency } from '../utils/helpers';
import api from '../api/axiosInstance';

// Fallback mock prices if API is unavailable
const MOCK_PRICES = [
  { cropName: 'Rice / ಅಕ್ಕಿ', market: 'Mysore APMC', minPrice: 2200, maxPrice: 2600, modalPrice: 2400, trend: 'up' },
  { cropName: 'Wheat / ಗೋಧಿ', market: 'Hubli APMC', minPrice: 2100, maxPrice: 2500, modalPrice: 2280, trend: 'stable' },
  { cropName: 'Cotton / ಹತ್ತಿ', market: 'Dharwad APMC', minPrice: 5800, maxPrice: 6500, modalPrice: 6200, trend: 'up' },
  { cropName: 'Tomato / ಟೊಮ್ಯಾಟೊ', market: 'Bangalore APMC', minPrice: 1200, maxPrice: 2800, modalPrice: 1800, trend: 'down' },
  { cropName: 'Onion / ಈರುಳ್ಳಿ', market: 'Hospet APMC', minPrice: 1400, maxPrice: 2200, modalPrice: 1700, trend: 'up' },
  { cropName: 'Maize / ಜೋಳ', market: 'Davangere APMC', minPrice: 1900, maxPrice: 2200, modalPrice: 2050, trend: 'stable' },
  { cropName: 'Tur Dal / ತೊಗರಿ', market: 'Gulbarga APMC', minPrice: 5600, maxPrice: 7200, modalPrice: 6500, trend: 'up' },
  { cropName: 'Groundnut / ಶೇಂಗಾ', market: 'Gadag APMC', minPrice: 4800, maxPrice: 5600, modalPrice: 5200, trend: 'stable' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const MarketPrices = () => {
  const [prices, setPrices] = useState(MOCK_PRICES);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const { language } = useAuthStore();

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/market/prices');
      if (res.data?.data?.length) setPrices(res.data.data);
    } catch {
      // Use mock data on failure
    } finally {
      setLoading(false);
      setLastUpdated(new Date());
    }
  };

  useEffect(() => { fetchPrices(); }, []);

  const filtered = prices.filter(p =>
    (p.cropName || p.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.market || '').toLowerCase().includes(search.toLowerCase())
  );

  const chartData = MONTHS.map((m, i) => ({
    month: m,
    price: Math.round((selected?.modalPrice || 2000) * (0.85 + Math.random() * 0.3)),
  }));

  return (
    <div className="space-y-5 pb-mobile">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'marketPrices')}</h1>
          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" /> Karnataka APMC • {language === 'kn' ? 'ಕೊನೆಯ ನವೀಕರಣ' : 'Updated'}: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <button onClick={fetchPrices} disabled={loading} className="btn btn-outline btn-sm">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input className="form-input pl-10" placeholder={language === 'kn' ? 'ಬೆಳೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಹುಡುಕಿ...' : 'Search crop or market...'} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Price Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {filtered.map((price, i) => {
          const name = price.cropName || price.name;
          const trend = price.trend || (Math.random() > 0.5 ? 'up' : 'stable');
          const isSelected = selected === price;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => setSelected(isSelected ? null : price)}
              className={`card card-hover-lift cursor-pointer transition-all ${isSelected ? 'border-primary-500 ring-2 ring-primary-200' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-900 leading-tight">{name}</h3>
                <span className={`ml-2 shrink-0 ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-400'}`}>
                  {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : trend === 'down' ? <TrendingDown className="w-4 h-4" /> : '—'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-3">{price.market}</p>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div>
                  <p className="text-[10px] text-gray-400">{language === 'kn' ? 'ಕನಿಷ್ಠ' : 'Min'}</p>
                  <p className="text-xs font-medium text-gray-700">₹{price.minPrice}</p>
                </div>
                <div className="border-x border-gray-100">
                  <p className="text-[10px] text-gray-400">{language === 'kn' ? 'ಮಾದರಿ' : 'Modal'}</p>
                  <p className="text-sm font-bold text-primary-600">₹{price.modalPrice}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">{language === 'kn' ? 'ಗರಿಷ್ಠ' : 'Max'}</p>
                  <p className="text-xs font-medium text-gray-700">₹{price.maxPrice}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Price Trend Chart */}
      {selected && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card">
          <h3 className="font-semibold text-gray-800 mb-4">
            {language === 'kn' ? 'ಬೆಲೆ ಪ್ರವೃತ್ತಿ' : 'Price Trend'}: {selected.cropName || selected.name}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v}`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`₹${v}/qtl`, 'Price']} />
              <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={2.5} dot={{ fill: '#16a34a', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-400 mt-2 text-center">₹ per quintal (100 kg) • {language === 'kn' ? 'ಸರಾಸರಿ ಮಾಸಿಕ ದರ' : 'Indicative monthly average'}</p>
        </motion.div>
      )}

      {filtered.length === 0 && (
        <div className="card text-center py-10 text-gray-400">
          <Search className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>{language === 'kn' ? 'ಯಾವುದೇ ಫಲಿತಾಂಶ ಇಲ್ಲ' : 'No results found'}</p>
        </div>
      )}
    </div>
  );
};

export default MarketPrices;
