import React, { useState, useEffect } from 'react';

// Popular coins for quick selection
const POPULAR_COINS = [
  { coinId: 'bitcoin',   coinName: 'Bitcoin',  symbol: 'BTC' },
  { coinId: 'ethereum',  coinName: 'Ethereum', symbol: 'ETH' },
  { coinId: 'solana',    coinName: 'Solana',   symbol: 'SOL' },
  { coinId: 'binancecoin', coinName: 'BNB',    symbol: 'BNB' },
  { coinId: 'ripple',    coinName: 'XRP',      symbol: 'XRP' },
  { coinId: 'dogecoin',  coinName: 'Dogecoin', symbol: 'DOGE' },
  { coinId: 'cardano',   coinName: 'Cardano',  symbol: 'ADA' },
  { coinId: 'polkadot',  coinName: 'Polkadot', symbol: 'DOT' },
];

const EMPTY_FORM = {
  coinId: '', coinName: '', symbol: '',
  quantity: '', buyPrice: '',
  buyDate: new Date().toISOString().split('T')[0],
  notes: '',
};

const HoldingModal = ({ isOpen, onClose, onSave, editData }) => {
  const [form, setForm]       = useState(EMPTY_FORM);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [customCoin, setCustomCoin] = useState(false);

  const isEditing = !!editData;

  // Populate form when editing
  useEffect(() => {
    if (editData) {
      setForm({
        coinId:   editData.coinId   || '',
        coinName: editData.coinName || '',
        symbol:   editData.symbol   || '',
        quantity: editData.quantity || '',
        buyPrice: editData.buyPrice || '',
        buyDate:  editData.buyDate
          ? new Date(editData.buyDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        notes: editData.notes || '',
      });
    } else {
      setForm(EMPTY_FORM);
      setCustomCoin(false);
    }
    setErrors({});
  }, [editData, isOpen]);

  if (!isOpen) return null;

  const selectCoin = (coin) => {
    setForm(f => ({ ...f, coinId: coin.coinId, coinName: coin.coinName, symbol: coin.symbol }));
    setCustomCoin(false);
    if (errors.coinName) setErrors(e => ({ ...e, coinName: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.coinName.trim()) errs.coinName = 'Select or enter a coin';
    if (!form.quantity || isNaN(form.quantity) || Number(form.quantity) <= 0)
      errs.quantity = 'Enter a valid quantity';
    if (!form.buyPrice || isNaN(form.buyPrice) || Number(form.buyPrice) <= 0)
      errs.buyPrice = 'Enter a valid buy price';
    if (!form.buyDate) errs.buyDate = 'Select a date';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await onSave({
        ...form,
        quantity: Number(form.quantity),
        buyPrice: Number(form.buyPrice),
      });
      onClose();
    } catch (err) {
      setErrors({ server: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg bg-[#0F1629] border border-slate-700 rounded-2xl shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">
            {isEditing ? 'Edit Holding' : 'Add New Holding'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl leading-none transition-colors"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Server error */}
          {errors.server && (
            <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {errors.server}
            </div>
          )}

          {/* Coin selection (only for new holdings) */}
          {!isEditing && (
            <div>
              <label className="form-label">Select Coin</label>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {POPULAR_COINS.map((coin) => (
                  <button
                    key={coin.coinId}
                    type="button"
                    onClick={() => selectCoin(coin)}
                    className={`py-2 px-1 rounded-lg text-xs font-medium border transition-all ${
                      form.coinId === coin.coinId
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                        : 'bg-[#141D35] border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {coin.symbol}
                  </button>
                ))}
              </div>

              {/* Custom coin toggle */}
              <button
                type="button"
                onClick={() => { setCustomCoin(true); setForm(f => ({ ...f, coinId: '', coinName: '', symbol: '' })); }}
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                + Enter custom coin
              </button>

              {customCoin && (
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <input
                      name="coinName"
                      placeholder="Coin Name (e.g. Bitcoin)"
                      value={form.coinName}
                      onChange={handleChange}
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <input
                      name="symbol"
                      placeholder="Symbol (e.g. BTC)"
                      value={form.symbol}
                      onChange={handleChange}
                      className="input-field text-sm uppercase"
                      onChange={(e) => setForm(f => ({ ...f, symbol: e.target.value.toUpperCase(), coinId: e.target.value.toLowerCase() }))}
                    />
                  </div>
                </div>
              )}

              {/* Show selected coin */}
              {form.coinName && !customCoin && (
                <div className="mt-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <span className="text-blue-400 text-sm font-medium">
                    Selected: {form.coinName} ({form.symbol})
                  </span>
                </div>
              )}
              {errors.coinName && <p className="error-text">{errors.coinName}</p>}
            </div>
          )}

          {/* Editing — show coin name as read-only */}
          {isEditing && (
            <div>
              <label className="form-label">Coin</label>
              <div className="px-4 py-3 bg-[#141D35] border border-slate-700 rounded-lg text-slate-300 text-sm">
                {form.coinName} ({form.symbol})
              </div>
            </div>
          )}

          {/* Quantity + Buy Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Quantity</label>
              <input
                name="quantity"
                type="number"
                step="any"
                placeholder="e.g. 0.5"
                value={form.quantity}
                onChange={handleChange}
                className={`input-field ${errors.quantity ? 'border-red-500' : ''}`}
              />
              {errors.quantity && <p className="error-text">{errors.quantity}</p>}
            </div>
            <div>
              <label className="form-label">Buy Price (USD)</label>
              <input
                name="buyPrice"
                type="number"
                step="any"
                placeholder="e.g. 65000"
                value={form.buyPrice}
                onChange={handleChange}
                className={`input-field ${errors.buyPrice ? 'border-red-500' : ''}`}
              />
              {errors.buyPrice && <p className="error-text">{errors.buyPrice}</p>}
            </div>
          </div>

          {/* Total invested preview */}
          {form.quantity && form.buyPrice && (
            <div className="px-4 py-2 bg-[#141D35] rounded-lg text-sm text-slate-400">
              Total Invested:{' '}
              <span className="text-white font-medium">
                ${(Number(form.quantity) * Number(form.buyPrice)).toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </span>
            </div>
          )}

          {/* Buy Date */}
          <div>
            <label className="form-label">Purchase Date</label>
            <input
              name="buyDate"
              type="date"
              value={form.buyDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`input-field ${errors.buyDate ? 'border-red-500' : ''}`}
            />
            {errors.buyDate && <p className="error-text">{errors.buyDate}</p>}
          </div>

          {/* Notes */}
          <div>
            <label className="form-label">Notes <span className="text-slate-500">(optional)</span></label>
            <input
              name="notes"
              type="text"
              placeholder="e.g. Long-term hold"
              value={form.notes}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-slate-700 text-slate-400 hover:text-white
                         hover:border-slate-600 rounded-lg transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="flex-1 btn-primary" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Saving…
                </span>
              ) : (
                isEditing ? 'Save Changes' : 'Add Holding'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HoldingModal;
