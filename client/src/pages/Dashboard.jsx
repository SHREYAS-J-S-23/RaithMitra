import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Package, DollarSign, CreditCard, Droplets, Activity, Lightbulb, Sun, Cloud, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useAuthStore } from '../store/authStore';
import { useCropStore } from '../store/cropStore';
import { useFinanceStore } from '../store/financeStore';
import { useLoanStore } from '../store/loanStore';
import { formatCurrency, formatDate, getTranslation } from '../utils/helpers';

const COLORS = ['#1B5E20', '#43A047', '#FBC02D', '#FF7043', '#8D6E63'];

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, delay = 0 }) => {
  const colorMap = {
    green: { bg: 'bg-[#E8F5E9]', text: 'text-[#1B5E20]', icon: 'text-[#2E7D32]' },
    red: { bg: 'bg-red-50', text: 'text-red-700', icon: 'text-red-500' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'text-blue-500' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-700', icon: 'text-purple-500' },
    yellow: { bg: 'bg-amber-50', text: 'text-amber-800', icon: 'text-amber-600' },
  };
  const c = colorMap[color] || colorMap.green;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.5, type: "spring", stiffness: 200 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group"
    >
      <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-bl from-gray-50 to-transparent rounded-bl-3xl -z-0 opacity-50 group-hover:scale-110 transition-transform duration-500"></div>

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">{title}</p>
          <p className={`text-3xl font-black tracking-tight ${c.text}`}>{value}</p>
          {subtitle && <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-wide">{subtitle}</p>}
          {trend && (
            <div className="mt-3 inline-flex items-center gap-1 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-md">
              {trend.startsWith('+') ? <TrendingUp className="w-3 h-3 text-green-600" /> : <TrendingDown className="w-3 h-3 text-red-500" />}
              <span className="text-[10px] font-bold text-gray-600">{trend}</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.bg} shadow-sm group-hover:rotate-6 transition-transform duration-300`}>
          <Icon className={`w-6 h-6 ${c.icon}`} />
        </div>
      </div>
    </motion.div>
  );
};

const Dashboard = () => {
  const { language, user } = useAuthStore();
  const { crops, fetchCrops } = useCropStore();
  const { transactions, fetchTransactions, getMonthlySummary } = useFinanceStore();
  const { loans, fetchLoans, getTotalOutstanding, getNextEMI } = useLoanStore();

  useEffect(() => {
    fetchCrops();
    fetchTransactions();
    fetchLoans();
  }, []);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const profit = totalIncome - totalExpenses;
  const activeCrops = crops.filter(c => c.status === 'active').length;
  const totalOutstanding = getTotalOutstanding();
  const nextEMI = getNextEMI();

  const monthlyData = getMonthlySummary().map(m => ({
    month: m.month.split('-')[1] + '/' + m.month.split('-')[0].slice(2),
    income: m.income,
    expense: m.expense,
    profit: m.income - m.expense
  }));

  const categories = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    categories[t.category] = (categories[t.category] || 0) + t.amount;
  });
  const pieData = Object.entries(categories).map(([name, value]) => ({ name, value })).slice(0, 5);

  const quickActions = [
    { path: '/disease', icon: '🔬', label: language === 'kn' ? 'ರೋಗ ಪರೀಕ್ಷೆ' : 'Check Disease', color: 'from-orange-400 to-deep-orange-600', bgImg: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?q=80&w=800&auto=format&fit=crop' },
    { path: '/recommendations', icon: '🌾', label: language === 'kn' ? 'ಬೆಳೆ ಸಲಹೆ' : 'Crop Advice', color: 'from-green-500 to-teal-700', bgImg: 'https://images.unsplash.com/photo-1625246333195-09299649a371?q=80&w=800&auto=format&fit=crop' },
    { path: '/irrigation', icon: '💧', label: language === 'kn' ? 'ನೀರಾವರಿ' : 'Irrigation', color: 'from-blue-400 to-indigo-600', bgImg: 'https://plus.unsplash.com/premium_photo-1661962692059-55d5a4319814?q=80&w=800&auto=format&fit=crop' },
    { path: '/prices', icon: '📈', label: language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ' : 'Prices', color: 'from-amber-400 to-yellow-600', bgImg: 'https://images.unsplash.com/photo-1605000797499-95a0535bc2c1?q=80&w=800&auto=format&fit=crop' },
  ];

  const now = new Date();
  const dateStr = now.toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="space-y-8 pb-20">
      
      {/* ── HERO SECTION ── */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="relative rounded-3xl overflow-hidden shadow-2xl h-[320px] group border-4 border-white"
      >
        <div className="absolute inset-0 bg-black/40 z-10 group-hover:bg-black/30 transition-colors duration-500"></div>
        <img 
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2600&auto=format&fit=crop" 
          alt="Farm Sunrise" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-[20s]"
        />
        
        <div className="absolute bottom-0 left-0 right-0 p-8 sm:p-10 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white mb-3 shadow-lg border border-white/10">
                <Sun className="w-3 h-3 text-yellow-300" />
                <span>Good Morning</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight drop-shadow-md">
                {language === 'kn' ? 'ಸ್ವಾಗತ,' : 'Welcome,'} <br/>
                <span className="text-amber-400">{user?.name || 'Farmer'}</span>
              </h1>
              <p className="text-gray-200 mt-2 font-medium flex items-center gap-2 text-sm sm:text-base">
                 <Calendar className="w-4 h-4" /> {dateStr}
              </p>
            </div>
            
            <div className="hidden sm:block text-right">
              <div className="flex items-center gap-2 text-white/90">
                 <Cloud className="w-5 h-5" />
                 <span className="text-3xl font-bold">28°C</span>
              </div>
              <p className="text-xs text-gray-300 font-medium mt-1">Clear Sky • {user?.district}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── STATS GRID ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-1">
        <StatCard title={language === 'kn' ? 'ಸಕ್ರಿಯ ಬೆಳೆಗಳು' : 'Active Crops'} value={activeCrops} icon={Package} color="green" subtitle={language === 'kn' ? 'ಆರೋಗ್ಯಕರ' : 'Healthy Growth'} delay={0.1} />
        <StatCard title={language === 'kn' ? 'ತಿಂಗಳ ಆದಾಯ' : 'Total Revenue'} value={`₹${formatCurrency(totalIncome)}`} icon={TrendingUp} color="yellow" subtitle={language === 'kn' ? '+12% ಕಳೆದ ತಿಂಗಳು' : '+12% vs last month'} trend="+12.5%" delay={0.2} />
        <StatCard title={language === 'kn' ? 'ತಿಂಗಳ ಖರ್ಚು' : 'Expenses'} value={`₹${formatCurrency(totalExpenses)}`} icon={DollarSign} color="red" subtitle={language === 'kn' ? 'ನಿಯಂತ್ರಣದಲ್ಲಿದೆ' : 'Under Control'} trend="-2.4%" delay={0.3} />
        <StatCard title={language === 'kn' ? 'ಬಾಕಿ ಸಾಲ' : 'Loan Due'} value={`₹${formatCurrency(totalOutstanding)}`} icon={CreditCard} color="blue" subtitle={nextEMI ? `EMI: ₹${nextEMI.amount} (${nextEMI.days} days)` : 'No dues'} delay={0.4} />
      </div>

      {/* ── QUICK ACTIONS ── */}
      <div>
        <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                {language === 'kn' ? 'ತ್ವರಿತ ಕಾರ್ಯಗಳು' : 'Quick Actions'}
            </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, i) => (
            <Link to={action.path} key={i}>
                <motion.div 
                    whileHover={{ y: -5, scale: 1.02 }}
                    className="relative h-32 rounded-2xl overflow-hidden shadow-lg group cursor-pointer border border-gray-200"
                >
                    <div className="absolute inset-0 bg-black/40 z-10 group-hover:bg-black/30 transition-all"></div>
                    <img src={action.bgImg} alt={action.label} className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                    
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white p-3 text-center">
                        <span className="text-3xl mb-2 drop-shadow-md">{action.icon}</span>
                        <span className="font-bold text-sm tracking-wide drop-shadow-md">{action.label}</span>
                    </div>
                </motion.div>
            </Link>
            ))}
        </div>
      </div>

      {/* ── CHARTS SECTION ── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Income vs Expense Graph */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800">{language === 'kn' ? 'ಆರ್ಥಿಕ ಅವಲೋಕನ' : 'Financial Overview'}</h3>
            <select className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-gray-600 outline-none">
                <option>Last 6 Months</option>
                <option>This Year</option>
            </select>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B5E20" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1B5E20" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="income" stroke="#1B5E20" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
           <h3 className="font-bold text-gray-800 mb-6">{language === 'kn' ? 'ವೆಚ್ಚದ ವಿಂಗಡಣೆ' : 'Expense Breakdown'}</h3>
           <div className="h-[200px] flex items-center justify-center">
             {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }}/>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
             ) : (
                <div className="text-gray-400 text-sm text-center">No expenses recorded yet</div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
