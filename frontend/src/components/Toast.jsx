import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ToastCtx = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((msg, type = 'info', duration = 6000) => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), duration);
  }, []);

  const remove = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), []);

  return (
    <ToastCtx.Provider value={{ add }}>
      {children}
      <div style={{ position:'fixed', bottom:'1.5rem', right:'1.5rem', zIndex:9999,
                    display:'flex', flexDirection:'column', gap:'10px', maxWidth:'360px' }}>
        {toasts.map(t => <ToastItem key={t.id} toast={t} onRemove={remove} />)}
      </div>
    </ToastCtx.Provider>
  );
};

const ICONS = { success:'✅', error:'❌', warning:'⚠️', info:'🔔' };
const COLORS = {
  success: { border:'var(--green-border)', bg:'rgba(16,185,129,.08)',  text:'var(--green)' },
  error:   { border:'var(--red-border)',   bg:'rgba(239,68,68,.08)',   text:'var(--red)'   },
  warning: { border:'var(--amber-border)', bg:'rgba(245,158,11,.08)',  text:'var(--amber)' },
  info:    { border:'var(--blue-border)',  bg:'rgba(59,130,246,.08)',  text:'var(--blue)'  },
};

const ToastItem = ({ toast, onRemove }) => {
  const c = COLORS[toast.type] || COLORS.info;
  return (
    <div className="animate-slide-in"
      style={{ background:'var(--bg-card)', border:`.5px solid ${c.border}`,
               borderRadius:'var(--radius)', padding:'.875rem 1rem',
               boxShadow:'var(--shadow-modal)', display:'flex', alignItems:'flex-start', gap:'10px' }}>
      <span style={{ fontSize:'16px', flexShrink:0 }}>{ICONS[toast.type]}</span>
      <p style={{ flex:1, fontSize:'13px', color:'var(--text-1)', lineHeight:1.5 }}>{toast.msg}</p>
      <button onClick={() => onRemove(toast.id)}
        style={{ color:'var(--text-3)', fontSize:'18px', lineHeight:1, background:'none',
                 border:'none', cursor:'pointer', flexShrink:0, padding:'0 0 0 4px' }}>×</button>
    </div>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
};
