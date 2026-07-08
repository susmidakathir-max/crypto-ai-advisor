import React, { useState, useEffect } from 'react';
import { portfolioService } from '../services/portfolio.service';
import HoldingModal from '../components/HoldingModal';

// ─── Individual Holding Card ──────────────────────────────────────────────────
const HoldingCard = ({ holding, onEdit, onDelete }) => {
  const totalInvested = holding.quantity * holding.buyPrice;
  const date = new Date(holding.buyDate).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  // Coin colour based on symbol
  const colours = {
    BTC: 'from-orange-500 to-yellow-500',
    ETH: 'from-blue-500 to-purple-500',
    SOL: 'from-purple-500 to-cyan-500',
    BNB: 'from-yellow-400 to-yellow-600',
    XRP: 'from-blue-400 to-blue-600',
    DOGE: 'from-yellow-500 to-yellow-700',
    ADA: 'from-blue-500 to-cyan-500',
    DOT: 'from-pink-500 to-purple-500',
  };
  const gradient = colours[holding.symbol] || 'from-slate-500 to-slate-700';

  return (
    <div className="card hover:border-slate-700 transition-colors group">
      <div className="flex items-start justify-between">
        {/* Coin info */}
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient}
                          flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
            {holding.symbol.slice(0, 3)}
          </div>
          <div>
            <p className="font-semibold text-white">{holding.coinName}</p>
            <p className="text-slate-500 text-sm">{holding.symbol}</p>
          </div>
        </div>

        {/* Action buttons — visible on hover */}
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(holding)}
            className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700
                       text-slate-300 rounded-lg transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(holding._id)}
            className="px-3 py-1.5 text-xs bg-red-500/10 hover:bg-red-500/20
                       text-red-400 rounded-lg transition-colors"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-4 mt-5">
        <div>
          <p className="text-xs text-slate-500 mb-1">Quantity</p>
          <p className="text-white font-medium text-sm">
            {holding.quantity} <span className="text-slate-400">{holding.symbol}</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Buy Price</p>
          <p className="text-white font-medium text-sm">
            ${holding.buyPrice.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Total Invested</p>
          <p className="text-white font-medium text-sm">
            ${totalInvested.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Date + notes */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-500">Bought on {date}</span>
        {holding.notes && (
          <span className="text-xs text-slate-500 italic truncate max-w-[180px]">
            {holding.notes}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ onAdd }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20
                    border border-blue-500/20 flex items-center justify-center text-3xl mb-5">
      ₿
    </div>
    <h3 className="text-xl font-semibold text-white mb-2">No holdings yet</h3>
    <p className="text-slate-400 text-sm mb-6 max-w-xs">
      Add your first crypto holding to start tracking your portfolio performance.
    </p>
    <button onClick={onAdd} className="btn-primary w-auto px-6">
      Add Your First Holding
    </button>
  </div>
);

// ─── Portfolio Summary Bar ────────────────────────────────────────────────────
const SummaryBar = ({ holdings }) => {
  const totalInvested = holdings.reduce((sum, h) => sum + h.quantity * h.buyPrice, 0);
  const totalCoins    = holdings.length;
  const uniqueCoins   = new Set(holdings.map(h => h.coinId)).size;

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[
        { label: 'Total Holdings', value: totalCoins, suffix: 'entries' },
        { label: 'Unique Coins',   value: uniqueCoins, suffix: 'coins' },
        {
          label: 'Total Invested',
          value: `$${totalInvested.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
          suffix: 'USD',
        },
      ].map(({ label, value, suffix }) => (
        <div key={label} className="card">
          <p className="text-xs text-slate-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{suffix}</p>
        </div>
      ))}
    </div>
  );
};

// ─── Main Portfolio Page ──────────────────────────────────────────────────────
const Portfolio = () => {
  const [holdings, setHoldings]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId]     = useState(null);

  // ── Load holdings ──────────────────────────────────────────────────────────
  const fetchHoldings = async () => {
    try {
      setLoading(true);
      const data = await portfolioService.getAll();
      setHoldings(data.data);
    } catch {
      setError('Failed to load holdings. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHoldings(); }, []);

  // ── Add ────────────────────────────────────────────────────────────────────
  const handleAdd = async (formData) => {
    const res = await portfolioService.add(formData);
    setHoldings(prev => [res.data, ...prev]);
  };

  // ── Edit ───────────────────────────────────────────────────────────────────
  const handleEdit = (holding) => {
    setEditTarget(holding);
    setModalOpen(true);
  };

  const handleUpdate = async (formData) => {
    const res = await portfolioService.update(editTarget._id, formData);
    setHoldings(prev => prev.map(h => h._id === editTarget._id ? res.data : h));
    setEditTarget(null);
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Remove this holding from your portfolio?')) return;
    try {
      await portfolioService.delete(id);
      setHoldings(prev => prev.filter(h => h._id !== id));
    } catch {
      alert('Failed to delete. Please try again.');
    }
  };

  const openAddModal = () => { setEditTarget(null); setModalOpen(true); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Portfolio</h1>
          <p className="text-slate-400 mt-1 text-sm">
            Track all your crypto holdings in one place.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500
                     text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/20"
        >
          <span className="text-lg leading-none">+</span>
          Add Holding
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            <p className="text-slate-400 text-sm">Loading your portfolio…</p>
          </div>
        </div>
      ) : holdings.length === 0 ? (
        <EmptyState onAdd={openAddModal} />
      ) : (
        <>
          <SummaryBar holdings={holdings} />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {holdings.map((h) => (
              <HoldingCard
                key={h._id}
                holding={h}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      <HoldingModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        onSave={editTarget ? handleUpdate : handleAdd}
        editData={editTarget}
      />
    </div>
  );
};

export default Portfolio;
