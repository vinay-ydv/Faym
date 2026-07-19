import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiZap, FiShoppingBag } from 'react-icons/fi';

const API = 'http://localhost:5000/api';

function SalesTable({ userId, refreshKey, onRefresh }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ brand: 'brand_1', earning: '' });
  const [toast, setToast] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadSales();
  }, [userId, refreshKey]);

  const loadSales = () => {
    setLoading(true);
    axios.get(`${API}/sales`, { params: { userId } })
      .then(res => setSales(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreateSale = async (e) => {
    e.preventDefault();
    if (!form.earning || Number(form.earning) <= 0) return;
    try {
      await axios.post(`${API}/sales`, { userId, brand: form.brand, earning: Number(form.earning) });
      showToastMsg('Sale created successfully!');
      setForm({ brand: 'brand_1', earning: '' });
      setShowForm(false);
      onRefresh();
    } catch (err) {
      showToastMsg(err.response?.data?.error || 'Error creating sale', 'error');
    }
  };

  const handleAdvancePayout = async () => {
    setProcessing(true);
    try {
      const res = await axios.post(`${API}/payouts/advance`, { userId });
      showToastMsg(`Advance payout: ₹${res.data.totalAdvance} for ${res.data.salesProcessed} sales`);
      onRefresh();
    } catch (err) {
      showToastMsg(err.response?.data?.error || 'Error processing advance', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Sales</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Manage sales for <span className="text-blue-400 font-medium">{userId}</span></p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleAdvancePayout}
            disabled={processing}
            className="btn-warning text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <FiZap size={16} />
            {processing ? 'Processing...' : 'Run Advance Payout'}
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <FiPlus size={16} />
            Add Sale
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreateSale} className="glass rounded-2xl p-5 mb-6 animate-fadeIn">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">New Sale</h3>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-xs text-[var(--text-secondary)] mb-1 block">Brand</label>
              <select
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="brand_1">brand_1</option>
                <option value="brand_2">brand_2</option>
                <option value="brand_3">brand_3</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs text-[var(--text-secondary)] mb-1 block">Earning (₹)</label>
              <input
                type="number"
                value={form.earning}
                onChange={(e) => setForm({ ...form, earning: e.target.value })}
                placeholder="e.g. 40"
                min="1"
                className="w-full bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button type="submit" className="btn-success text-white px-5 py-2.5 rounded-xl text-sm font-medium cursor-pointer">
              Create
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : sales.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <FiShoppingBag className="mx-auto text-4xl text-[var(--text-secondary)] mb-3" />
          <p className="text-[var(--text-secondary)] mb-4">No sales found. Add your first sale!</p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto cursor-pointer"
          >
            <FiPlus size={16} />
            Add Sale
          </button>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-color)]">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Brand</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Earning</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Advance Paid</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Advance Done</th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale, i) => (
                <tr key={sale._id} className="table-row border-b border-[var(--border-color)] last:border-0 animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
                  <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-medium">{sale.brand}</td>
                  <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-semibold">₹{sale.earning}</td>
                  <td className="px-5 py-4 font-medium">
                    <span className={`status-badge status-${sale.status}`}>{sale.status}</span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--text-primary)]">₹{sale.advancePaid}</td>
                  <td className="px-5 py-4 text-sm">
                    {sale.advanceDone ? (
                      <span className="text-green-400">✓ Yes</span>
                    ) : (
                      <span className="text-[var(--text-secondary)]">✗ No</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">{new Date(sale.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
}

export default SalesTable;
