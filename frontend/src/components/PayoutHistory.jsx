import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDollarSign, FiClock } from 'react-icons/fi';

const API = 'http://localhost:5000/api';

function PayoutHistory({ userId, refreshKey, onRefresh }) {
  const [payouts, setPayouts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadData();
  }, [userId, refreshKey]);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      axios.get(`${API}/payouts`, { params: { userId } }),
      axios.get(`${API}/users/${userId}`)
    ]).then(([payoutsRes, userRes]) => {
      setPayouts(payoutsRes.data);
      setUser(userRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  const showToastMsg = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getWithdrawalCooldown = () => {
    if (!user?.lastWithdrawalAt) return null;
    const lastTime = new Date(user.lastWithdrawalAt).getTime();
    const nextAllowed = lastTime + 24 * 60 * 60 * 1000;
    const now = Date.now();
    if (now >= nextAllowed) return null;
    const diff = nextAllowed - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const cooldown = getWithdrawalCooldown();

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    setProcessing(true);
    try {
      const res = await axios.post(`${API}/payouts/withdraw`, { userId, amount: Number(amount) });
      showToastMsg(`Withdrawal initiated: ₹${amount}. Remaining: ₹${res.data.remainingBalance}`);
      setAmount('');
      onRefresh();
    } catch (err) {
      showToastMsg(err.response?.data?.error || 'Withdrawal failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusUpdate = async (payoutId, status) => {
    try {
      const res = await axios.patch(`${API}/payouts/${payoutId}/status`, { status });
      showToastMsg(res.data.message);
      onRefresh();
    } catch (err) {
      showToastMsg(err.response?.data?.error || 'Error updating status', 'error');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Payouts</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Withdrawals &amp; payout history for <span className="text-blue-400 font-medium">{userId}</span></p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          <div className="glass rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-400 flex items-center justify-center">
                <FiDollarSign className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">Withdraw Funds</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  Available balance: <span className="text-green-400 font-bold">₹{user?.walletBalance || 0}</span>
                </p>
              </div>
            </div>

            {cooldown && (
              <div className="flex items-center gap-2 bg-yellow-500/10 text-yellow-400 rounded-xl px-4 py-3 mb-4 text-sm">
                <FiClock size={16} />
                <span>Next withdrawal available in <strong>{cooldown}</strong></span>
              </div>
            )}

            <form onSubmit={handleWithdraw} className="flex gap-3">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount to withdraw"
                min="1"
                className="flex-1 bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                type="submit"
                disabled={processing || !!cooldown || !user?.walletBalance}
                className="btn-success text-white px-6 py-3 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : 'Withdraw'}
              </button>
            </form>
          </div>

          {payouts.length > 0 ? (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-color)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Payout History</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border-color)]">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Type</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Amount</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Description</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Date</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((payout, i) => (
                    <tr key={payout._id} className="table-row border-b border-[var(--border-color)] last:border-0 animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
                      <td className="px-5 py-4 text-sm text-[var(--text-primary)] font-medium capitalize">{payout.type}</td>
                      <td className="px-5 py-4 text-sm font-semibold">
                        <span className={payout.amount >= 0 ? 'text-green-400' : 'text-red-400'}>
                          ₹{payout.amount}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`status-badge status-${payout.status}`}>{payout.status}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-[var(--text-secondary)] max-w-[200px] truncate">{payout.description}</td>
                      <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">{new Date(payout.createdAt).toLocaleString()}</td>
                      <td className="px-5 py-4">
                        {payout.status === 'initiated' && payout.type === 'withdrawal' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleStatusUpdate(payout._id, 'completed')}
                              className="text-xs bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors cursor-pointer"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(payout._id, 'cancelled')}
                              className="text-xs bg-yellow-500/20 text-yellow-400 px-3 py-1.5 rounded-lg hover:bg-yellow-500/30 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(payout._id, 'failed')}
                              className="text-xs bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                            >
                              Fail
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="glass rounded-2xl p-12 text-center">
              <FiDollarSign className="mx-auto text-4xl text-[var(--text-secondary)] mb-3" />
              <p className="text-[var(--text-secondary)]">No payout history yet.</p>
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

export default PayoutHistory;
