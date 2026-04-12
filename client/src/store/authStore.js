import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';
import { showToast } from '../utils/helpers';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: null, // null = checking, false = not auth, true = auth
      loading: false,
      error: null,
      language: 'en',

      setLanguage: (lang) => {
        set({ language: lang });
      },

      login: async (phoneNumber, password) => {
        set({ loading: true, error: null });
        try {
          const response = await api.post('/auth/login', { phone: phoneNumber, password });
          const { token, farmer } = response.data.data;

          localStorage.setItem('token', token);
          set({
            user: farmer,
            token,
            isAuthenticated: true,
            loading: false,
            error: null,
          });

          showToast(farmer.preferredLanguage === 'kannada' ? 'ಸ್ವಾಗತ! ಯಶಸ್ವಿಯಾಗಿ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ' : 'Welcome! Login successful', 'success');
          return farmer;
        } catch (error) {
          const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
          set({ error: msg, loading: false });
          showToast(msg, 'error');
          throw error;
        }
      },

      register: async (userData) => {
        set({ loading: true, error: null });
        try {
          const response = await api.post('/auth/register', userData);
          const { token, farmer } = response.data.data;

          localStorage.setItem('token', token);
          set({
            user: farmer,
            token,
            isAuthenticated: true,
            loading: false,
            error: null,
          });

          showToast('Registration successful! Welcome to RayTamitra', 'success');
          return farmer;
        } catch (error) {
          const msg = error.response?.data?.message || 'Registration failed. Please try again.';
          set({ error: msg, loading: false });
          showToast(msg, 'error');
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('raytamitra_token');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
        showToast('Logged out successfully', 'info');
      },

      validateToken: async () => {
        const token = localStorage.getItem('token') || localStorage.getItem('raytamitra_token');
        if (!token) {
          set({ isAuthenticated: false });
          return false;
        }

        try {
          const response = await api.get('/auth/me');
          set({
            user: response.data.data,
            token,
            isAuthenticated: true,
          });
          return true;
        } catch (error) {
          // Token is invalid or expired
          localStorage.removeItem('token');
          localStorage.removeItem('raytamitra_token');
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          });
          return false;
        }
      },

      updateProfile: async (profileData) => {
        set({ loading: true });
        try {
          const response = await api.put('/farmer/profile', profileData);
          set({ user: response.data.data, loading: false });
          showToast('Profile updated successfully', 'success');
          return response.data.data;
        } catch (error) {
          set({ loading: false });
          showToast('Failed to update profile', 'error');
          throw error;
        }
      },

      updateUserLocation: (location) => {
        set((state) => ({
          user: state.user ? { ...state.user, location } : null,
        }));
      },
    }),
    {
      name: 'raytamitra-auth',
      partialize: (state) => ({
        token: state.token,
        language: state.language,
        user: state.user,
      }),
    }
  )
);
