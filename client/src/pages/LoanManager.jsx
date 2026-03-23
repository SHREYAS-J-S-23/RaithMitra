import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, CreditCard, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import api from '../api/axiosInstance';
import { showToast, getTranslation } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';

const emptyLoan = {
  bankName: '', loanType: 'Agricultural Loan', principalAmount: '', interestRate: '',
  takenDate: '', dueDate: '', emiDay: ''
};

const LoanManager = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyLoan);
  const [emiPreview, setEmiPreview] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const { language } = useAuthStore();

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const [loansRes, summaryRes] = await Promise.all([
        api.get('/loans'),
        api.get('/loans/summary')
      ]);
      setLoans(loansRes.data.data);
      setSummary(summaryRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLoans(); }, []);

  useEffect(() => {
    const { principalAmount, interestRate, takenDate, dueDate } = form;
    if (principalAmount && interestRate && takenDate && dueDate) {
      const start = new Date(takenDate);
      const end = new Date(dueDate);
      const totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());

      if (totalMonths > 0) {
        const R = Number(interestRate) / 12 / 100;
        const P = Number(principalAmount);
        const N = totalMonths;
        const EMI = R === 0
          ? Math.round(P / N)
          : Math.round(P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1));

        setEmiPreview({ emiAmount: EMI, totalMonths });
      } else {
        setEmiPreview(null);
      }
    } else {
      setEmiPreview(null);
    }
  }, [form.principalAmount, form.interestRate, form.takenDate, form.dueDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/loans', form);
      showToast(res.data.message, 'success');
      setShowModal(false);
      setForm(emptyLoan);
      fetchLoans();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding loan', 'error');
    }
  };

  const handlePayEMI = async (loanId) => {
    try {
      const res = await api.put(`/loans/${loanId}/pay-emi`);
      showToast(res.data.message, 'success');
      fetchLoans();
    } catch (err) {
      showToast('Failed to mark EMI as paid. Please try again.', 'error');
    }
  };

  const handleCloseLoan = async (loanId) => {
    if (!window.confirm('Are you sure you want to close this loan?')) return;
    try {
      await api.put(`/loans/${loanId}/close`);
      showToast('Loan closed successfully', 'success');
      fetchLoans();
    } catch (err) {
      showToast('Failed to close loan. Please try again.', 'error');
    }
  };

  const handleDelete = async (loanId) => {
    if (!window.confirm('Are you sure you want to completely delete this loan?')) return;
    try {
      await api.delete(`/loans/${loanId}`);
      showToast('Loan deleted successfully', 'success');
      fetchLoans();
    } catch (err) {
      showToast('Failed to delete loan. Please try again.', 'error');
    }
  };

  return (
    <div className="space-y-5 pb-mobile">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{getTranslation(language, 'loanManager') || 'Loan Manager'}</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus className="w-4 h-4 mr-1" /> {getTranslation(language, 'addLoan') || 'Add Loan'}
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card border-l-4 border-teal-500">
            <p className="text-xs text-gray-500 mb-1">{language === 'kn' ? 'ಒಟ್ಟು ಸಾಲ' : 'Total Debt'}</p>
            <p className="text-2xl font-bold text-red-600">₹{summary.totalDebt?.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-400 mt-1">{summary.activeLoans} active loans</p>
          </div>
          <div className="card border-l-4 border-emerald-500">
            <p className="text-xs text-gray-500 mb-1">{language === 'kn' ? 'ಪಾವತಿಸಿದ ಮೊತ್ತ' : 'Total Paid'}</p>
            <p className="text-2xl font-bold text-teal-600">₹{summary.totalPaid?.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-400 mt-1">{summary.closedLoans} closed loans</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[1, 2].map(i => <div key={i} className="card"><div className="skeleton h-6 w-3/4 mb-3" /><div className="skeleton h-4 w-full mb-2" /><div className="skeleton h-2 w-full" /></div>)}</div>
      ) : loans.length === 0 ? (
        <div className="card text-center py-12">
          <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 font-medium">No loans added</p>
          <button onClick={() => setShowModal(true)} className="btn btn-primary mt-4">Add Loan</button>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map(loan => (
            <div key={loan._id} className={`bg-white rounded-xl shadow p-4 border-l-4 ${loan.isOverdue ? "border-red-500" : loan.status === "closed" ? "border-gray-300" : "border-teal-500"}`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    {loan.bankName}
                    <button onClick={() => handleDelete(loan._id)} className="text-gray-400 hover:text-red-500 ml-2"><X className="w-3.5 h-3.5"/></button>
                  </h3>
                  <p className="text-xs text-gray-500">{loan.loanType}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${loan.isOverdue ? "bg-red-100 text-red-600" : loan.status === "closed" ? "bg-gray-100 text-gray-500" : "bg-teal-100 text-teal-700"}`}>
                  {loan.isOverdue ? "⚠️ Overdue" : loan.status === "closed" ? "✅ Closed" : "🟢 Active"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="text-center bg-gray-50 rounded-lg p-2">
                  <p className="text-sm font-bold text-gray-800">₹{loan.emiAmount?.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-gray-500">Monthly EMI</p>
                </div>
                <div className="text-center bg-gray-50 rounded-lg p-2">
                  <p className="text-sm font-bold text-teal-700">₹{loan.remainingAmount?.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-gray-500">Remaining</p>
                </div>
                <div className="text-center bg-gray-50 rounded-lg p-2">
                  <p className="text-sm font-bold text-gray-800">{loan.emisRemaining}</p>
                  <p className="text-xs text-gray-500">EMIs Left</p>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{loan.emisPaid} EMIs paid</span>
                  <span>{loan.totalMonths} total</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="h-2 rounded-full bg-teal-500 transition-all" style={{ width: `${loan.progressPercent}%` }} />
                </div>
                <p className="text-xs text-gray-400 mt-1 text-right">{loan.progressPercent}% completed</p>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3 text-xs text-gray-600">
                <div><span className="font-semibold">Taken:</span> {new Date(loan.takenDate).toLocaleDateString("en-IN")}</div>
                <div><span className="font-semibold">Final Due:</span> {new Date(loan.dueDate).toLocaleDateString("en-IN")}</div>
                <div><span className="font-semibold">EMI Day:</span> {loan.emiDay}th / month</div>
                <div className={loan.isOverdue ? "text-red-600 font-semibold" : "text-teal-700 font-semibold"}>
                  <span className="font-semibold">Next EMI:</span> {loan.nextEMIDate ? new Date(loan.nextEMIDate).toLocaleDateString("en-IN") : 'N/A'}
                  {loan.isOverdue && " ⚠️"}
                </div>
              </div>

              <p className="text-xs text-gray-400 mb-3">
                Interest Rate: {loan.interestRate}% p.a. &middot; Total repayment: ₹{(loan.emiAmount * loan.totalMonths)?.toLocaleString("en-IN")}
              </p>

              {loan.status !== "closed" && (
                <div className="flex gap-2">
                  <button onClick={() => handlePayEMI(loan._id)} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${loan.isOverdue ? "bg-red-500 hover:bg-red-600 text-white" : "bg-teal-600 hover:bg-teal-700 text-white"}`}>
                    {loan.isOverdue ? "⚠️ Pay Overdue EMI" : "✅ Mark EMI Paid"}
                  </button>
                  <button onClick={() => handleCloseLoan(loan._id)} className="px-4 py-2 rounded-xl text-sm font-semibold border border-gray-300 text-gray-600 hover:bg-gray-50">
                    Close
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white rounded-t-2xl">
                <h3 className="font-semibold">{getTranslation(language, 'addLoan') || 'Add Loan'}</h3>
                <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <input placeholder="Bank Name *" required value={form.bankName} onChange={e => setForm({...form, bankName: e.target.value})} className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                  <input placeholder="Loan Type (e.g. Agricultural Loan)" value={form.loanType} onChange={e => setForm({...form, loanType: e.target.value})} className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                  <input type="number" required placeholder="Loan Amount (₹) *" value={form.principalAmount} onChange={e => setForm({...form, principalAmount: e.target.value})} className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                  <input type="number" step="0.1" required placeholder="Annual Interest Rate (%) *" value={form.interestRate} onChange={e => setForm({...form, interestRate: e.target.value})} className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Loan Taken Date *</label>
                      <input type="date" required value={form.takenDate} onChange={e => setForm({...form, takenDate: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Final Repayment Date *</label>
                      <input type="date" required value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">EMI Day of Month * (1-28)</label>
                    <input type="number" required min="1" max="28" placeholder="Enter day (1-28) *" value={form.emiDay} onChange={e => setForm({...form, emiDay: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500" />
                  </div>

                  {emiPreview && (
                    <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                      <p className="text-xs text-teal-600 font-semibold mb-2">📊 EMI Calculation Preview</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-teal-700">₹{emiPreview.emiAmount.toLocaleString("en-IN")}</p>
                          <p className="text-xs text-gray-500">Monthly EMI</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-teal-700">{emiPreview.totalMonths}</p>
                          <p className="text-xs text-gray-500">Total Months</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Total repayment: ₹{(emiPreview.emiAmount * emiPreview.totalMonths).toLocaleString("en-IN")}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline flex-1">Cancel</button>
                  <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                    {loading ? <span className="loading-spinner w-4 h-4 border-white" /> : 'Save Loan'}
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

export default LoanManager;
