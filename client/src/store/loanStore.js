import { create } from 'zustand';
import api from '../utils/api';
import { showToast } from '../utils/helpers';

export const useLoanStore = create((set, get) => ({
  loans: [],
  loading: false,
  error: null,

  fetchLoans: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/loans');
      set({ loans: response.data.data || [], loading: false });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch loans';
      set({ error: msg, loading: false, loans: [] });
    }
  },

  addLoan: async (loanData) => {
    set({ loading: true });
    try {
      const response = await api.post('/loans', loanData);
      set((state) => ({
        loans: [response.data.data, ...state.loans],
        loading: false,
      }));
      showToast('Loan added successfully', 'success');
      return response.data.data;
    } catch (error) {
      set({ loading: false });
      const msg = error.response?.data?.message || 'Failed to add loan';
      showToast(msg, 'error');
      throw error;
    }
  },

  updateLoan: async (id, updateData) => {
    set({ loading: true });
    try {
      const response = await api.put(`/loans/${id}`, updateData);
      set((state) => ({
        loans: state.loans.map(l => l._id === id ? response.data.data : l),
        loading: false,
      }));
      showToast('Loan updated successfully', 'success');
      return response.data.data;
    } catch (error) {
      set({ loading: false });
      showToast('Failed to update loan', 'error');
      throw error;
    }
  },

  deleteLoan: async (id) => {
    set({ loading: true });
    try {
      await api.delete(`/loans/${id}`);
      set((state) => ({
        loans: state.loans.filter(l => l._id !== id),
        loading: false,
      }));
      showToast('Loan deleted', 'info');
    } catch (error) {
      set({ loading: false });
      showToast('Failed to delete loan', 'error');
      throw error;
    }
  },

  payEMI: async (id) => {
    set({ loading: true });
    try {
      const response = await api.post(`/loans/${id}/pay-emi`);
      set((state) => ({
        loans: state.loans.map(l => l._id === id ? response.data.data : l),
        loading: false,
      }));
      showToast('EMI payment recorded!', 'success');
      return response.data.data;
    } catch (error) {
      set({ loading: false });
      showToast('Failed to record EMI payment', 'error');
      throw error;
    }
  },

  // Computed helpers
  getActiveLoanCount: () => get().loans.filter(l => l.status === 'active').length,
  getTotalOutstanding: () => get().loans.filter(l => l.status === 'active').reduce((sum, l) => sum + (l.remainingAmount || 0), 0),
  getNextEMI: () => {
    const active = get().loans.filter(l => l.status === 'active' && l.dueDate);
    if (!active.length) return null;
    return active.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  },
}));
