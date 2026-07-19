import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiShield, FiRefreshCw } from 'react-icons/fi';

const API = 'http://localhost:5000/api';

function AdminPanel({ userId, refreshKey, onRefresh }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [decisions, setDecisions] = useState({});
  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadSales();
  }, [userId, refreshKey]);

  const loadSales = () => {
    setLoading(true);
    setResult(null);
    axios.get(`${API}/sales`, { params: { userId } })
      .then(res => {
        setSales(res.data);
        const d = {};
        res.data.filter(s => s.status === 'pending').forEach(s => {
          d[s._id] = 'approved';
        });
        setDecisions(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const pendingSales = sales.filter(s => s.status === 'pending');
  const reconciledSales = sales.filter(s => s.status !== 'pending');

  const handleReconcile = async () => {
    if (pendingSales.length === 0) return;
    setProcessing(true);
    try {
      const reconciliations = Object.entries(decisions).map(([saleId, newStatus]) => ({ saleId, newStatus }));
      const res = await axios.post(`${API}/payouts/reconcile`, { userId, reconciliations });
      setResult(res.data);
      showToastMsg(`Reconciliation complete! Final payout: ₹${res.data.totalFinalPayout}`);
      onRefresh();
    } catch (err) {
      showToastMsg(err.response?.data?.error || 'Error during reconciliation', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Admin Panel</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Reconcile sales for <span className="text-blue-400 font-medium">{userId}</span></p>
        </div>
        <button
          onClick={loadSales}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
        >
          <FiRefreshCw size={18} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {pendingSales.length > 0 ? (
            <div className="glass rounded-2xl overflow-hidden mb-6">
              <div className="px-5 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Pending Sales ({pendingSales.length})
                </h3>
                <button
                  onClick={handleReconcile}
                  disabled={processing}
                  className="btn-primary text-white px-5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 cursor-pointer"
                >
                  <FiShield size={14} />
                  {processing ? 'Reconciling...' : 'Reconcile All'}
                </button>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Brand</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Earning</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Advance Paid</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingSales.map((sale, i) => (
                    <tr key={sale._id} className="table-row border-b border-[var(--border-color)] last:border-0 animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-medium">{sale.brand}</td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-semibold">₹{sale.earning}</td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)]">₹{sale.advancePaid}</td>
                      <td className="px-5 py-4">
                        <select
                          value={decisions[sale._id] || 'approved'}
                          onChange={(e) => setDecisions({ ...decisions, [sale._id]: e.target.value })}
                          className={`rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 border-0 cursor-pointer ${
                            decisions[sale._id] === 'rejected'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-green-500/20 text-green-400'
                          }`}
                        >
                          <option value="approved">✓ Approve</option>
                          <option value="rejected">✗ Reject</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="glass rounded-2xl p-12 text-center mb-6">
              <FiShield className="mx-auto text-4xl text-[var(--text-secondary)] mb-3" />
              <p className="text-[var(--text-secondary)]">No pending sales to reconcile.</p>
            </div>
          )}

          {result && (
            <div className="glass rounded-2xl overflow-hidden mb-6 animate-fadeIn">
              <div className="px-5 py-4 border-b border-[var(--border-color)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Reconciliation Breakdown</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Earning</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Advance Paid</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  {result.breakdown.map((item, i) => (
                    <tr key={i} className="table-row border-b border-[var(--border-color)] last:border-0">
                      <td className="px-5 py-4">
                        <span className={`status-badge status-${item.status}`}>{item.status}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)]">₹{item.earning}</td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)]">₹{item.advancePaid}</td>
                      <td className="px-5 py-4 text-sm font-semibold">
                        <span className={item.adjustment >= 0 ? 'text-green-400' : 'text-red-400'}>
                          {item.adjustment >= 0 ? '+' : ''}₹{item.adjustment}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-5 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">Total Final Payout</span>
                  <span className={`text-xl font-bold ${result.totalFinalPayout >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ₹{result.totalFinalPayout}
                  </span>
                </div>
              </div>
            </div>
          )}

          {reconciledSales.length > 0 && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-color)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Reconciled Sales ({reconciledSales.length})</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Brand</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Earning</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Advance Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {reconciledSales.map((sale) => (
                    <tr key={sale._id} className="table-row border-b border-[var(--border-color)] last:border-0">
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-medium">{sale.brand}</td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-semibold">₹{sale.earning}</td>
                      <td className="px-5 py-4 font-medium">
                        <span className={`status-badge status-${sale.status}`}>{sale.status}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)]">₹{sale.advancePaid}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
}

export default AdminPanel;
