import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, TrendingUp, TrendingDown, DollarSign, Trash2, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useFinanceStore } from '../store/financeStore';
import { useAuthStore } from '../store/authStore';
import { formatCurrency, formatDate, getTranslation } from '../utils/helpers';

const INCOME_CATS = ['Crop Sale', 'Government Subsidy', 'Other Income', 'Insurance Claim'];
const EXPENSE_CATS = ['Seeds', 'Fertilizer', 'Pesticide', 'Labour', 'Equipment', 'Irrigation', 'Transport', 'Land Rent', 'EMI', 'Other'];

const emptyForm = { type: 'expense', category: '', amount: '', date: new Date().toISOString().split('T')[0], note: '' };

const FinanceTracker = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const { transactions, loading, fetchTransactions, addTransaction, deleteTransaction, getMonthlySummary } = useFinanceStore();
  const { language } = useAuthStore();

  useEffect(() => { fetchTransactions(); }, []);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const profit = totalIncome - totalExpense;
  const monthlyData = getMonthlySummary();

  const filtered = transactions.filter(t => {
    const cat = (t.category || '').toLowerCase();
    const note = (t.note || '').toLowerCase();
    return cat.includes(search.toLowerCase()) || note.includes(search.toLowerCase());
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addTransaction({ ...form, amount: Number(form.amount) });
    setShowModal(false);
    setForm(emptyForm);
  };

  const cats = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  return (
    <div className="space-y-5 pb-mobile">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'financeTracker')}</h1>
        <button onClick={() => { setForm(emptyForm); setShowModal(true); }} className="btn btn-primary">
          <Plus className="w-4 h-4 mr-1" /> {language === 'kn' ? 'ಸೇರಿಸಿ' : 'Add'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-2"><TrendingUp className="w-5 h-5 text-green-600" /></div>
          <p className="text-xs text-gray-500 mb-1">{getTranslation(language, 'totalIncome')}</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalIncome)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card text-center">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-2"><TrendingDown className="w-5 h-5 text-red-600" /></div>
          <p className="text-xs text-gray-500 mb-1">{getTranslation(language, 'totalExpenses')}</p>
          <p className="text-lg font-bold text-red-600">{formatCurrency(totalExpense)}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card text-center">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${profit >= 0 ? 'bg-blue-100' : 'bg-red-100'}`}>
            <DollarSign className={`w-5 h-5 ${profit >= 0 ? 'text-blue-600' : 'text-red-600'}`} /></div>
          <p className="text-xs text-gray-500 mb-1">{getTranslation(language, 'profitLoss')}</p>
          <p className={`text-lg font-bold ${profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>{formatCurrency(profit)}</p>
        </motion.div>
      </div>

      {/* Monthly Chart */}
      {monthlyData.length > 0 && (
        <div className="card">
          <h3 className="text-base font-semibold text-gray-800 mb-4">{language === 'kn' ? 'ಮಾಸಿಕ ಸಾರಾಂಶ' : 'Monthly Summary'}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="income" fill="#16a34a" radius={[4,4,0,0]} name="Income" />
              <Bar dataKey="expense" fill="#ef4444" radius={[4,4,0,0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Transaction List */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">{language === 'kn' ? 'ವಹಿವಾಟುಗಳು' : 'Transactions'} ({filtered.length})</h3>
          <div className="relative w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="form-input pl-9 text-sm" placeholder={language === 'kn' ? 'ಹುಡುಕಿ...' : 'Search...'} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">{language === 'kn' ? 'ವಹಿವಾಟು ಇಲ್ಲ' : 'No transactions found'}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.slice().reverse().map((tx, i) => (
              <motion.div key={tx._id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${tx.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {tx.type === 'income' ? '↑' : '↓'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{tx.note || tx.category}</p>
                    <p className="text-xs text-gray-400">{tx.category} • {formatDate(tx.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                  <button onClick={() => deleteTransaction(tx._id)} className="text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 50 }} animate={{ y: 0 }} exit={{ y: 50 }}
              className="bg-white rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h3 className="font-semibold">{language === 'kn' ? 'ವಹಿವಾಟು ಸೇರಿಸಿ' : 'Add Transaction'}</h3>
                <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Type toggle */}
                <div className="tab-bar">
                  <button type="button" onClick={() => setForm(f => ({ ...f, type: 'income', category: '' }))}
                    className={`tab-btn ${form.type === 'income' ? 'tab-btn-active' : 'tab-btn-inactive'}`}>
                    + {language === 'kn' ? 'ಆದಾಯ' : 'Income'}
                  </button>
                  <button type="button" onClick={() => setForm(f => ({ ...f, type: 'expense', category: '' }))}
                    className={`tab-btn ${form.type === 'expense' ? 'tab-btn-active' : 'tab-btn-inactive'}`}>
                    − {language === 'kn' ? 'ವೆಚ್ಚ' : 'Expense'}
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">{getTranslation(language, 'category')}</label>
                  <select required className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    <option value="">-- {language === 'kn' ? 'ಆಯ್ಕೆ ಮಾಡಿ' : 'Select'} --</option>
                    {cats.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">{getTranslation(language, 'amount')} (₹) *</label>
                    <input type="number" min="1" required className="form-input" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{getTranslation(language, 'date')}</label>
                    <input type="date" required className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{getTranslation(language, 'description')}</label>
                  <input className="form-input" placeholder={language === 'kn' ? 'ವಿವರ...' : 'Note (optional)'} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline flex-1">{getTranslation(language, 'cancel')}</button>
                  <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                    {loading ? <span className="loading-spinner w-4 h-4 border-white" /> : getTranslation(language, 'save')}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FinanceTracker;
