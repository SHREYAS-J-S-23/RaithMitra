import { create } from 'zustand';
import api from '../utils/api';
import { showToast } from '../utils/helpers';

export const useCropStore = create((set, get) => ({
  crops: [],
  loading: false,
  error: null,
  lastUpdate: null,
  syncInProgress: false,

  // =========== FETCH & SYNC ===========
  fetchCrops: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/crops');
      set({ crops: response.data.data || [], loading: false, lastUpdate: new Date() });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to fetch crops';
      set({ error: msg, loading: false, crops: [] });
    }
  },

  // =========== CREATE ===========
  addCrop: async (cropData) => {
    set({ loading: true, syncInProgress: true });
    try {
      const response = await api.post('/crops', cropData);
      const newCrop = response.data.data;
      
      // Instantly add to state before waiting for server confirmation
      set((state) => ({
        crops: [newCrop, ...state.crops],
        loading: false,
        syncInProgress: false,
        lastUpdate: new Date(),
      }));
      
      showToast('🌱 Crop added successfully!', 'success');
      return newCrop;
    } catch (error) {
      set({ loading: false, syncInProgress: false });
      const msg = error.response?.data?.message || 'Failed to add crop';
      showToast(msg, 'error');
      throw error;
    }
  },

  // =========== UPDATE ===========
  updateCrop: async (id, cropData) => {
    set({ loading: true, syncInProgress: true });
    try {
      const response = await api.put(`/crops/${id}`, cropData);
      const updated = response.data.data;
      
      set((state) => ({
        crops: state.crops.map(c => (c._id === id ? updated : c)),
        loading: false,
        syncInProgress: false,
        lastUpdate: new Date(),
      }));
      
      showToast('✏️ Crop updated successfully!', 'success');
      return updated;
    } catch (error) {
      set({ loading: false, syncInProgress: false });
      const msg = error.response?.data?.message || 'Failed to update crop';
      showToast(msg, 'error');
      throw error;
    }
  },

  // =========== DELETE ===========
  deleteCrop: async (id) => {
    set({ loading: true, syncInProgress: true });
    try {
      await api.delete(`/crops/${id}`);
      
      set((state) => ({
        crops: state.crops.filter(c => c._id !== id),
        loading: false,
        syncInProgress: false,
        lastUpdate: new Date(),
      }));
      
      showToast('🗑️ Crop removed', 'info');
    } catch (error) {
      set({ loading: false, syncInProgress: false });
      showToast('Failed to delete crop', 'error');
      throw error;
    }
  },

  // =========== HARVEST ===========
  harvestCrop: async (id, harvestData) => {
    return get().updateCrop(id, {
      status: 'harvested',
      yieldKg: harvestData.yieldKg,
      actualHarvestDate: harvestData.date || new Date().toISOString(),
      soldPricePerKg: harvestData.soldPricePerKg,
      totalIncome: harvestData.totalIncome,
    });
  },

  // =========== GETTERS ===========
  getCropById: (id) => get().crops.find(c => c._id === id || c.id === id),

  // =========== STATS (Real-Time) ===========
  getTotalCrops: () => get().crops.length,
  getActiveCrops: () => get().crops.filter(c => c.status === 'active'),
  getActiveCount: () => get().crops.filter(c => c.status === 'active').length,
  getHarvestedCount: () => get().crops.filter(c => c.status === 'harvested').length,
  getPlanningCount: () => get().crops.filter(c => c.status === 'planning').length,
  
  getReadyForHarvest: () => {
    const today = new Date();
    return get().crops.filter(c => {
      if (c.status !== 'active') return false;
      if (!c.expectedHarvest) return false;
      const harvestDate = new Date(c.expectedHarvest);
      const daysUntil = Math.ceil((harvestDate - today) / (1000 * 60 * 60 * 24));
      return daysUntil <= 7 && daysUntil >= 0;
    });
  },

  getUpcomingHarvest: () => {
    const today = new Date();
    return get().crops.filter(c => {
      if (c.status !== 'active') return false;
      if (!c.expectedHarvest) return false;
      const harvestDate = new Date(c.expectedHarvest);
      const daysUntil = Math.ceil((harvestDate - today) / (1000 * 60 * 60 * 24));
      return daysUntil > 7;
    });
  },

  getDaysToHarvest: () => {
    const crops = get().getActiveCrops();
    if (crops.length === 0) return null;
    
    const today = new Date();
    const harvestDates = crops
      .filter(c => c.expectedHarvest)
      .map(c => {
        const harvestDate = new Date(c.expectedHarvest);
        return Math.ceil((harvestDate - today) / (1000 * 60 * 60 * 24));
      });
    
    return harvestDates.length > 0 ? Math.min(...harvestDates) : null;
  },

  getTotalIncome: () => get().crops.reduce((sum, c) => sum + (c.totalIncome || 0), 0),
  getTotalExpenses: () => get().crops.reduce((sum, c) =>
    sum + (c.seedCost || 0) + (c.fertilizerCost || 0) + (c.laborCost || 0), 0),
  
  getTotalArea: () => get().crops.reduce((sum, c) => sum + (c.area || 0), 0),
  getTotalExpectedYield: () => get().crops.reduce((sum, c) => sum + (c.expectedYield || 0), 0),

  // =========== HEALTH STATS ===========
  getHealthStats: () => {
    const crops = get().crops;
    return {
      healthy: crops.filter(c => c.healthStatus === 'healthy').length,
      fair: crops.filter(c => c.healthStatus === 'fair').length,
      poor: crops.filter(c => c.healthStatus === 'poor').length,
    };
  },

  // =========== CROP TYPES ===========
  getCropsByType: (type) => get().crops.filter(c => c.cropType === type),

  // =========== RECENT ACTIVITY ===========
  getRecentActivity: (limit = 5) => {
    return get()
      .crops
      .filter(c => c.lastUpdated)
      .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      .slice(0, limit);
  },
}));
