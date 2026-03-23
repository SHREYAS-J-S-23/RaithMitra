import { create } from 'zustand';
import api from '../utils/api';
import { showToast } from '../utils/helpers';

export const useFinanceStore = create((set, get) => ({
  transactions: [],
  loading: false,
  error: null,

  fetchTransactions: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/finance', { params });
      set({ transactions: response.data.data || [], loading: false });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch transactions';
      set({ error: msg, loading: false, transactions: [] });
    }
  },

  addTransaction: async (data) => {
    set({ loading: true });
    try {
      const response = await api.post('/finance', data);
      const newTx = response.data.data;
      set((state) => ({ transactions: [newTx, ...state.transactions], loading: false }));
      showToast('Transaction added!', 'success');
      return newTx;
    } catch (error) {
      set({ loading: false });
      const msg = error.response?.data?.message || 'Failed to add transaction';
      showToast(msg, 'error');
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    set({ loading: true });
    try {
      await api.delete(`/finance/${id}`);
      set((state) => ({ transactions: state.transactions.filter(t => t._id !== id), loading: false }));
      showToast('Transaction deleted', 'info');
    } catch (error) {
      set({ loading: false });
      showToast('Failed to delete transaction', 'error');
      throw error;
    }
  },

  // Computed helpers
  getTotalIncome: () => get().transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
  getTotalExpenses: () => get().transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
  getMonthlySummary: () => {
    const txs = get().transactions;
    const byMonth = {};
    txs.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0, month: key };
      if (t.type === 'income') byMonth[key].income += t.amount;
      else byMonth[key].expense += t.amount;
    });
    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);
  },
}));
