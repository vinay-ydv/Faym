import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FiHome, FiShoppingBag, FiShield, FiDollarSign, FiUser } from 'react-icons/fi';
import Dashboard from './components/Dashboard';
import SalesTable from './components/SalesTable';
import AdminPanel from './components/AdminPanel';
import PayoutHistory from './components/PayoutHistory';
import './App.css';

const API = 'http://localhost:5000/api';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'sales', label: 'Sales', icon: FiShoppingBag },
  { id: 'admin', label: 'Admin Panel', icon: FiShield },
  { id: 'payouts', label: 'Payouts', icon: FiDollarSign },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userId, setUserId] = useState('john_doe');
  const [users, setUsers] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserIdInput, setNewUserIdInput] = useState('');

  const triggerRefresh = useCallback(() => setRefreshKey(k => k + 1), []);

  useEffect(() => {
    axios.get(`${API}/users`).then(res => {
      setUsers(res.data);
      if (res.data.length > 0 && !res.data.find(u => u.userId === userId)) {
        setUserId(res.data[0].userId);
      }
    }).catch(() => {});
  }, [refreshKey]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserIdInput.trim()) return;
    try {
      const cleanId = newUserIdInput.trim();
      await axios.get(`${API}/users/${cleanId}`);
      setUserId(cleanId);
      setNewUserIdInput('');
      setIsCreatingUser(false);
      triggerRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard userId={userId} refreshKey={refreshKey} />;
      case 'sales': return <SalesTable userId={userId} refreshKey={refreshKey} onRefresh={triggerRefresh} />;
      case 'admin': return <AdminPanel userId={userId} refreshKey={refreshKey} onRefresh={triggerRefresh} />;
      case 'payouts': return <PayoutHistory userId={userId} refreshKey={refreshKey} onRefresh={triggerRefresh} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <header className="glass sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <FiDollarSign className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--text-primary)]">Payout Manager</h1>
              <p className="text-xs text-[var(--text-secondary)]">Affiliate Sales Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiUser className="text-[var(--text-secondary)]" />
            {isCreatingUser ? (
              <form onSubmit={handleCreateUser} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={newUserIdInput}
                  onChange={(e) => setNewUserIdInput(e.target.value)}
                  placeholder="New User ID..."
                  className="bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-32"
                  autoFocus
                />
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreatingUser(false)}
                  className="bg-slate-600 hover:bg-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex gap-2 items-center">
                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-32"
                >
                  {users.length > 0 ? (
                    users.map(u => (
                      <option key={u.userId} value={u.userId}>{u.userId}</option>
                    ))
                  ) : (
                    <option value="john_doe">john_doe</option>
                  )}
                </select>
                <button
                  onClick={() => setIsCreatingUser(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-2 text-sm font-medium cursor-pointer transition-colors"
                >
                  + New
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <nav className="flex gap-2 mb-8">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="animate-fadeIn" key={activeTab}>
          {renderTab()}
        </div>
      </div>
    </div>
  );
}

export default App;
