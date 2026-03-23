import { translations, getTranslation as getTranslationFromLang } from './language';

export const getTranslation = getTranslationFromLang;

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const formatArea = (area, unit = 'hectares') => {
  return `${area || 0} ${unit}`;
};

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export const showToast = (message, type = 'success') => {
  // Remove existing toasts
  document.querySelectorAll('.raytamitra-toast').forEach(t => t.remove());

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  const colors = {
    success: 'bg-teal-600',
    error: 'bg-red-600',
    warning: 'bg-amber-500',
    info: 'bg-blue-600',
  };

  const toast = document.createElement('div');
  toast.className = `raytamitra-toast fixed top-4 right-4 px-5 py-3 rounded-xl text-white z-[9999]
    shadow-float flex items-center gap-2 text-sm font-medium ${colors[type] || colors.info}`;
  toast.style.cssText = 'opacity: 0; transform: translateY(-10px); transition: all 0.3s ease;';
  toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  // Remove after 4 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

export const daysUntil = (date) => {
  if (!date) return null;
  const diff = new Date(date) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const getStatusColor = (status) => {
  const colors = {
    active: 'badge-success',
    growing: 'badge-success',
    harvested: 'badge-info',
    sold: 'badge-purple',
    planning: 'badge-warning',
    active_loan: 'badge-warning',
    paid: 'badge-success',
    overdue: 'badge-danger',
  };
  return colors[status?.toLowerCase()] || 'badge-info';
};

export const mockResponse = (data, delay = 500) => {
  return new Promise(resolve => {
    setTimeout(() => resolve({ data }), delay);
  });
};
