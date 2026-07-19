import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDollarSign, FiClock, FiCheckCircle, FiXCircle, FiTrendingUp } from 'react-icons/fi';

const API = 'http://localhost:5000/api';

function Dashboard({ userId, refreshKey }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, totalEarnings: 0, pendingEarnings: 0, advancePaid: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${API}/users/${userId}`),
      axios.get(`${API}/sales`, { params: { userId } })
    ]).then(([userRes, salesRes]) => {
      setUser(userRes.data);
      const sales = salesRes.data;
      setStats({
        pending: sales.filter(s => s.status === 'pending').length,
        approved: sales.filter(s => s.status === 'approved').length,
        rejected: sales.filter(s => s.status === 'rejected').length,
        totalEarnings: sales.reduce((sum, s) => sum + s.earning, 0),
        pendingEarnings: sales.filter(s => s.status === 'pending').reduce((sum, s) => sum + s.earning, 0),
        advancePaid: sales.reduce((sum, s) => sum + s.advancePaid, 0)
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [userId, refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { label: 'Wallet Balance', value: `₹${user?.walletBalance || 0}`, icon: FiDollarSign, gradient: 'from-blue-500 to-cyan-400', desc: 'Available for withdrawal' },
    { label: 'Pending Earnings', value: `₹${stats.pendingEarnings}`, icon: FiClock, gradient: 'from-yellow-500 to-orange-400', desc: `${stats.pending} pending sales` },
    { label: 'Total Earnings', value: `₹${stats.totalEarnings}`, icon: FiTrendingUp, gradient: 'from-purple-500 to-pink-400', desc: `Across all ${stats.pending + stats.approved + stats.rejected} sales` },
    { label: 'Advance Paid', value: `₹${stats.advancePaid}`, icon: FiCheckCircle, gradient: 'from-green-500 to-emerald-400', desc: '10% advance on pending sales' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h2>
        <p className="text-[var(--text-secondary)] text-sm mt-1">Overview for <span className="text-blue-400 font-medium">{userId}</span></p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="stat-card glass rounded-2xl p-5 animate-fadeIn" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center`}>
                  <Icon className="text-white text-lg" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[var(--text-primary)] mb-1">{card.value}</p>
              <p className="text-sm font-medium text-[var(--text-secondary)]">{card.label}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1 opacity-70">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <FiClock className="text-yellow-400" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">Pending</span>
          </div>
          <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <FiCheckCircle className="text-green-400" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">Approved</span>
          </div>
          <p className="text-3xl font-bold text-green-400">{stats.approved}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <FiXCircle className="text-red-400" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">Rejected</span>
          </div>
          <p className="text-3xl font-bold text-red-400">{stats.rejected}</p>
        </div>
      </div>

      {user?.lastWithdrawalAt && (
        <div className="glass rounded-2xl p-5 mt-5">
          <p className="text-sm text-[var(--text-secondary)]">
            <FiClock className="inline mr-2" />
            Last withdrawal: <span className="text-[var(--text-primary)] font-medium">{new Date(user.lastWithdrawalAt).toLocaleString()}</span>
          </p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
