import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Leaf, X, Search, Calendar, DollarSign } from 'lucide-react';
import { useCropStore } from '../store/cropStore';
import { useAuthStore } from '../store/authStore';
import { formatCurrency, formatDate, getTranslation } from '../utils/helpers';

const CROPS = ['Rice', 'Wheat', 'Cotton', 'Maize', 'Sugarcane', 'Tomato', 'Jowar', 'Bajra', 'Tur', 'Groundnut', 'Soybean', 'Onion'];
const SEASONS = [{ value: 'kharif', label: 'Kharif / ಖರೀಫ್' }, { value: 'rabi', label: 'Rabi / ರಾಬಿ' }, { value: 'zaid', label: 'Zaid / ಝೈದ್' }];

const emptyForm = {
  cropName: '', variety: '', season: 'kharif', area: '', sowDate: '',
  expectedHarvestDate: '', seedCost: '', fertilizerCost: '', laborCost: '',
  status: 'active', notes: '',
};

const statusBadge = { active: 'badge-success', harvested: 'badge-info', planning: 'badge-warning', sold: 'badge-purple' };
const statusIcons = { active: '🌱', harvested: '🌾', planning: '📋', sold: '💰' };

const Field = ({ label, children }) => (
  <div className="form-group">{label && <label className="form-label">{label}</label>}{children}</div>
);

const CropManager = () => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const { crops, loading, fetchCrops, addCrop, updateCrop, deleteCrop } = useCropStore();
  const { language } = useAuthStore();

  useEffect(() => { fetchCrops(); }, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (crop) => {
    setEditing(crop);
    setForm({
      cropName: crop.cropName || '', variety: crop.variety || '', season: crop.season || 'kharif',
      area: crop.area || '', sowDate: crop.sowDate?.split('T')[0] || '',
      expectedHarvestDate: crop.expectedHarvestDate?.split('T')[0] || '',
      seedCost: crop.seedCost || '', fertilizerCost: crop.fertilizerCost || '',
      laborCost: crop.laborCost || '', status: crop.status || 'active', notes: crop.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form, area: Number(form.area), seedCost: Number(form.seedCost), fertilizerCost: Number(form.fertilizerCost), laborCost: Number(form.laborCost) };
    try {
      if (editing) await updateCrop(editing._id, data);
      else await addCrop(data);
      setShowModal(false);
    } catch {}
  };

  const handleDelete = async (id) => {
    if (window.confirm(language === 'kn' ? 'ಈ ಬೆಳೆಯನ್ನು ಅಳಿಸಲು ಖಚಿತವಾಗಿ ಬಯಸುವಿರಾ?' : 'Delete this crop?')) {
      await deleteCrop(id);
    }
  };

  const filtered = crops.filter(c => {
    const name = (c.cropName || '').toLowerCase();
    const matchSearch = name.includes(search.toLowerCase());
    const matchStatus = !filterStatus || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-5 pb-mobile">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'cropManager')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{crops.length} {language === 'kn' ? 'ಬೆಳೆಗಳು ಒಟ್ಟು' : 'crops total'}</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary">
          <Plus className="w-4 h-4 mr-1" /> {getTranslation(language, 'addCrop')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="form-input pl-10" placeholder={language === 'kn' ? 'ಬೆಳೆ ಹುಡುಕಿ...' : 'Search crops...'} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">{language === 'kn' ? 'ಎಲ್ಲ ಸ್ಥಿತಿ' : 'All Status'}</option>
          <option value="active">{language === 'kn' ? 'ಬೆಳೆಯುತ್ತಿದೆ' : 'Growing'}</option>
          <option value="harvested">{language === 'kn' ? 'ಕಟಾವು' : 'Harvested'}</option>
          <option value="sold">{language === 'kn' ? 'ಮಾರಾಟ' : 'Sold'}</option>
          <option value="planning">{language === 'kn' ? 'ಯೋಜನೆ' : 'Planning'}</option>
        </select>
      </div>

      {/* Crop Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="card"><div className="skeleton h-6 w-3/4 mb-3" /><div className="skeleton h-4 w-1/2 mb-2" /><div className="skeleton h-4 w-full" /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-3">🌱</div>
          <p className="text-gray-500 font-medium">{language === 'kn' ? 'ಯಾವುದೇ ಬೆಳೆ ಇಲ್ಲ' : 'No crops found'}</p>
          <button onClick={openAdd} className="btn btn-primary mt-4">{getTranslation(language, 'addCrop')}</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((crop, i) => {
            const costs = (crop.seedCost || 0) + (crop.fertilizerCost || 0) + (crop.laborCost || 0);
            const income = crop.totalIncome || 0;
            const profit = income - costs;
            return (
              <motion.div key={crop._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card card-hover-lift">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{statusIcons[crop.status] || '🌾'}</span>
                      <h3 className="font-semibold text-gray-900 text-lg">{crop.cropName}</h3>
                    </div>
                    <p className="text-sm text-gray-500">{crop.variety || (language === 'kn' ? 'ತಳಿ ಇಲ್ಲ' : 'No variety')}</p>
                  </div>
                  <span className={`badge ${statusBadge[crop.status] || 'badge-info'} capitalize`}>{crop.status}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 text-xs">{language === 'kn' ? 'ವಿಸ್ತೀರ್ಣ' : 'Area'}</p>
                    <p className="font-medium">{crop.area} {language === 'kn' ? 'ಎಕ್ರೆ' : 'acres'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <p className="text-gray-400 text-xs">{language === 'kn' ? 'ಹಂಗಾಮು' : 'Season'}</p>
                    <p className="font-medium capitalize">{crop.season}</p>
                  </div>
                </div>

                {crop.sowDate && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {language === 'kn' ? 'ನಾಟಿ:' : 'Sown:'} {formatDate(crop.sowDate)}
                    {crop.expectedHarvestDate && ` → ${formatDate(crop.expectedHarvestDate)}`}
                  </div>
                )}

                <div className="border-t border-gray-100 pt-3 mt-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">{language === 'kn' ? 'ಖರ್ಚು' : 'Cost'}: {formatCurrency(costs)}</span>
                    <span className={`text-sm font-semibold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {profit >= 0 ? '+' : ''}{formatCurrency(profit)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  <button onClick={() => openEdit(crop)} className="btn btn-outline btn-sm flex-1">
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> {getTranslation(language, 'edit')}
                  </button>
                  <button onClick={() => handleDelete(crop._id)} className="btn btn-sm text-red-600 hover:bg-red-50 border border-red-200">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
                <h3 className="text-lg font-semibold">{editing ? getTranslation(language, 'editCrop') : getTranslation(language, 'addCrop')}</h3>
                <button onClick={() => setShowModal(false)} className="btn-icon text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label={`${getTranslation(language, 'cropName')} *`}>
                    <select className="form-input" required value={form.cropName} onChange={e => setForm(f => ({ ...f, cropName: e.target.value }))}>
                      <option value="">-- {language === 'kn' ? 'ಆಯ್ಕೆ ಮಾಡಿ' : 'Select'} --</option>
                      {CROPS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label={getTranslation(language, 'variety')}>
                    <input className="form-input" placeholder="e.g. BPT 5204" value={form.variety} onChange={e => setForm(f => ({ ...f, variety: e.target.value }))} />
                  </Field>
                  <Field label={`${getTranslation(language, 'area')} (${language === 'kn' ? 'ಎಕ್ರೆ' : 'acres'}) *`}>
                    <input type="number" step="0.1" min="0" required className="form-input" placeholder="2.5" value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))} />
                  </Field>
                  <Field label={getTranslation(language, 'season')}>
                    <select className="form-input" value={form.season} onChange={e => setForm(f => ({ ...f, season: e.target.value }))}>
                      {SEASONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </Field>
                  <Field label={language === 'kn' ? 'ನಾಟಿ ದಿನಾಂಕ' : 'Sow Date'}>
                    <input type="date" className="form-input" value={form.sowDate} onChange={e => setForm(f => ({ ...f, sowDate: e.target.value }))} />
                  </Field>
                  <Field label={language === 'kn' ? 'ನಿರೀಕ್ಷಿತ ಕಟಾವು' : 'Expected Harvest'}>
                    <input type="date" className="form-input" value={form.expectedHarvestDate} onChange={e => setForm(f => ({ ...f, expectedHarvestDate: e.target.value }))} />
                  </Field>
                  <Field label={language === 'kn' ? 'ಬೀಜ ವೆಚ್ಚ (₹)' : 'Seed Cost (₹)'}>
                    <input type="number" className="form-input" placeholder="0" value={form.seedCost} onChange={e => setForm(f => ({ ...f, seedCost: e.target.value }))} />
                  </Field>
                  <Field label={language === 'kn' ? 'ಗೊಬ್ಬರ ವೆಚ್ಚ (₹)' : 'Fertilizer (₹)'}>
                    <input type="number" className="form-input" placeholder="0" value={form.fertilizerCost} onChange={e => setForm(f => ({ ...f, fertilizerCost: e.target.value }))} />
                  </Field>
                  <Field label={language === 'kn' ? 'ಕೂಲಿ ವೆಚ್ಚ (₹)' : 'Labor Cost (₹)'}>
                    <input type="number" className="form-input" placeholder="0" value={form.laborCost} onChange={e => setForm(f => ({ ...f, laborCost: e.target.value }))} />
                  </Field>
                  <Field label={getTranslation(language, 'status')}>
                    <select className="form-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      <option value="planning">{language === 'kn' ? 'ಯೋಜನೆ' : 'Planning'}</option>
                      <option value="active">{language === 'kn' ? 'ಬೆಳೆಯುತ್ತಿದೆ' : 'Growing'}</option>
                      <option value="harvested">{language === 'kn' ? 'ಕಟಾವು' : 'Harvested'}</option>
                      <option value="sold">{language === 'kn' ? 'ಮಾರಾಟ' : 'Sold'}</option>
                    </select>
                  </Field>
                </div>
                <div className="flex gap-3 pt-2">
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

export default CropManager;
