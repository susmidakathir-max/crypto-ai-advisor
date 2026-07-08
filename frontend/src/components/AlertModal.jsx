import React, { useState } from 'react';
import { useAlerts } from '../context/AlertContext';

const POPULAR = [
  { coinId:'bitcoin',    coinName:'Bitcoin',  symbol:'BTC' },
  { coinId:'ethereum',   coinName:'Ethereum', symbol:'ETH' },
  { coinId:'solana',     coinName:'Solana',   symbol:'SOL' },
  { coinId:'binancecoin',coinName:'BNB',      symbol:'BNB' },
  { coinId:'ripple',     coinName:'XRP',      symbol:'XRP' },
  { coinId:'dogecoin',   coinName:'Dogecoin', symbol:'DOGE'},
];

const AlertModal = ({ isOpen, onClose }) => {
  const { addAlert } = useAlerts();
  const [coin, setCoin]         = useState(null);
  const [condition, setCondition] = useState('below');
  const [price, setPrice]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coin)  return setError('Select a coin');
    if (!price || isNaN(price) || Number(price) <= 0) return setError('Enter a valid price');
    setLoading(true); setError('');
    try {
      await addAlert({ ...coin, condition, targetPrice: Number(price) });
      setPrice(''); setCoin(null); setCondition('below');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create alert');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:999, display:'flex', alignItems:'center',
                  justifyContent:'center', background:'rgba(0,0,0,.65)', backdropFilter:'blur(4px)',
                  padding:'1rem' }}
         onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="animate-scale-in"
        style={{ width:'100%', maxWidth:'440px', background:'var(--bg-card)',
                 border:'.5px solid var(--border-md)', borderRadius:'var(--radius-lg)',
                 boxShadow:'var(--shadow-modal)', overflow:'hidden' }}>

        {/* Header */}
        <div style={{ padding:'1.25rem 1.5rem', borderBottom:'.5px solid var(--border)',
                      display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h2 style={{ fontSize:'15px', fontWeight:600, color:'var(--text-1)' }}>Create Price Alert</h2>
            <p style={{ fontSize:'12px', color:'var(--text-3)', marginTop:'2px' }}>
              Get notified when a coin crosses your target
            </p>
          </div>
          <button onClick={onClose}
            style={{ width:'30px', height:'30px', borderRadius:'8px', background:'rgba(255,255,255,.06)',
                     border:'.5px solid var(--border)', color:'var(--text-2)',
                     fontSize:'18px', cursor:'pointer', display:'flex',
                     alignItems:'center', justifyContent:'center' }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding:'1.5rem' }}>
          {error && (
            <div style={{ padding:'10px 14px', background:'var(--red-bg)', border:'.5px solid var(--red-border)',
                          borderRadius:'var(--radius-sm)', color:'var(--red)', fontSize:'13px', marginBottom:'1rem' }}>
              {error}
            </div>
          )}

          {/* Coin picker */}
          <div style={{ marginBottom:'1.25rem' }}>
            <label className="form-label">Select coin</label>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
              {POPULAR.map(c => (
                <button type="button" key={c.coinId} onClick={() => setCoin(c)}
                  style={{ padding:'10px 8px', borderRadius:'var(--radius-sm)', fontSize:'12px',
                           fontWeight:500, cursor:'pointer',
                           background: coin?.coinId === c.coinId ? 'var(--blue-bg)' : 'var(--bg-input)',
                           border: `.5px solid ${coin?.coinId === c.coinId ? 'var(--blue)' : 'var(--border-md)'}`,
                           color: coin?.coinId === c.coinId ? 'var(--blue)' : 'var(--text-2)',
                           transition:'all var(--dur) var(--ease)' }}>
                  {c.symbol}
                  <div style={{ fontSize:'10px', color:'var(--text-3)', marginTop:'2px' }}>{c.coinName}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Condition */}
          <div style={{ marginBottom:'1.25rem' }}>
            <label className="form-label">Alert condition</label>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
              {['below','above'].map(c => (
                <button type="button" key={c} onClick={() => setCondition(c)}
                  style={{ padding:'10px', borderRadius:'var(--radius-sm)', fontSize:'13px',
                           fontWeight:500, cursor:'pointer',
                           background: condition === c
                             ? (c === 'below' ? 'var(--red-bg)' : 'var(--green-bg)')
                             : 'var(--bg-input)',
                           border: `.5px solid ${condition === c
                             ? (c === 'below' ? 'var(--red)' : 'var(--green)')
                             : 'var(--border-md)'}`,
                           color: condition === c
                             ? (c === 'below' ? 'var(--red)' : 'var(--green)')
                             : 'var(--text-2)',
                           transition:'all var(--dur) var(--ease)' }}>
                  {c === 'below' ? '📉 Drops below' : '📈 Rises above'}
                </button>
              ))}
            </div>
          </div>

          {/* Target price */}
          <div style={{ marginBottom:'1.5rem' }}>
            <label className="form-label">Target price (USD)</label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)',
                             color:'var(--text-3)', fontSize:'14px', pointerEvents:'none' }}>$</span>
              <input type="number" step="any" placeholder="e.g. 60000"
                value={price} onChange={e => setPrice(e.target.value)}
                className="input-field" style={{ paddingLeft:'28px' }} />
            </div>
            {coin && price && (
              <p style={{ fontSize:'12px', color:'var(--text-3)', marginTop:'6px' }}>
                Alert when <strong style={{ color:'var(--text-2)' }}>{coin.coinName}</strong> {condition === 'below' ? 'drops below' : 'rises above'}{' '}
                <strong style={{ color: condition === 'below' ? 'var(--red)' : 'var(--green)' }}>
                  ${Number(price).toLocaleString()}
                </strong>
              </p>
            )}
          </div>

          <div style={{ display:'flex', gap:'10px' }}>
            <button type="button" onClick={onClose} className="btn-ghost"
              style={{ flex:1, border:'.5px solid var(--border-md)' }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex:2 }}>
              {loading ? <><span className="spinner" style={{ width:'14px', height:'14px' }} /> Creating…</> : '🔔 Create Alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlertModal;
