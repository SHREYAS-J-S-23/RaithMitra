import { create } from 'zustand';
import api from '../utils/api';
import { showToast } from '../utils/helpers';

export const useCropStore = create((set, get) => ({
  crops: [],
  loading: false,
  error: null,

  fetchCrops: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/crops');
      set({ crops: response.data.data || [], loading: false });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch crops';
      set({ error: msg, loading: false, crops: [] });
    }
  },

  addCrop: async (cropData) => {
    set({ loading: true });
    try {
      const response = await api.post('/crops', cropData);
      const newCrop = response.data.data;
      set((state) => ({ crops: [newCrop, ...state.crops], loading: false }));
      showToast('Crop added successfully!', 'success');
      return newCrop;
    } catch (error) {
      set({ loading: false });
      const msg = error.response?.data?.message || 'Failed to add crop';
      showToast(msg, 'error');
      throw error;
    }
  },

  updateCrop: async (id, cropData) => {
    set({ loading: true });
    try {
      const response = await api.put(`/crops/${id}`, cropData);
      const updated = response.data.data;
      set((state) => ({
        crops: state.crops.map(c => (c._id === id ? updated : c)),
        loading: false,
      }));
      showToast('Crop updated successfully!', 'success');
      return updated;
    } catch (error) {
      set({ loading: false });
      const msg = error.response?.data?.message || 'Failed to update crop';
      showToast(msg, 'error');
      throw error;
    }
  },

  deleteCrop: async (id) => {
    set({ loading: true });
    try {
      await api.delete(`/crops/${id}`);
      set((state) => ({ crops: state.crops.filter(c => c._id !== id), loading: false }));
      showToast('Crop deleted', 'info');
    } catch (error) {
      set({ loading: false });
      showToast('Failed to delete crop', 'error');
      throw error;
    }
  },

  harvestCrop: async (id, harvestData) => {
    return get().updateCrop(id, {
      status: 'harvested',
      yieldKg: harvestData.yieldKg,
      actualHarvestDate: harvestData.date || new Date().toISOString(),
      soldPricePerKg: harvestData.soldPricePerKg,
      totalIncome: harvestData.totalIncome,
    });
  },

  getCropById: (id) => get().crops.find(c => c._id === id || c.id === id),

  // Computed stats
  getActiveCrops: () => get().crops.filter(c => c.status === 'active'),
  getTotalIncome: () => get().crops.reduce((sum, c) => sum + (c.totalIncome || 0), 0),
  getTotalExpenses: () => get().crops.reduce((sum, c) =>
    sum + (c.seedCost || 0) + (c.fertilizerCost || 0) + (c.laborCost || 0), 0),
}));
