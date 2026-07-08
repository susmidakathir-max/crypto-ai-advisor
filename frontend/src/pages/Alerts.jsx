import React, { useState } from 'react';
import { useAlerts } from '../context/AlertContext';
import AlertModal from '../components/AlertModal';

const StatusDot = ({ active, triggered }) => {
  const color = triggered ? 'var(--amber)' : active ? 'var(--green)' : 'var(--text-3)';
  return <span style={{ display:'inline-block', width:'7px', height:'7px',
                        borderRadius:'50%', background:color }} />;
};

const Alerts = () => {
  const { alerts, removeAlert, toggleAlert, loadAlerts } = useAlerts();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting]   = useState(null);

  const handleDelete = async (id) => {
    setDeleting(id);
    try { await removeAlert(id); } catch { alert('Failed to delete.'); }
    finally { setDeleting(null); }
  };

  const active    = alerts.filter(a => a.isActive && !a.triggered);
  const triggered = alerts.filter(a => a.triggered);
  const inactive  = alerts.filter(a => !a.isActive && !a.triggered);

  const AlertCard = ({ a }) => (
    <div className="card animate-fade-in"
      style={{ display:'flex', alignItems:'center', gap:'12px',
               borderColor: a.triggered ? 'var(--amber-border)' : a.isActive ? 'var(--green-border)' : 'var(--border)' }}>
      <div style={{ width:'40px', height:'40px', borderRadius:'10px', flexShrink:0,
                    background: a.condition === 'below' ? 'var(--red-bg)' : 'var(--green-bg)',
                    border:`.5px solid ${a.condition === 'below' ? 'var(--red-border)' : 'var(--green-border)'}`,
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px' }}>
        {a.condition === 'below' ? '📉' : '📈'}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
          <p style={{ fontSize:'14px', fontWeight:500, color:'var(--text-1)' }}>
            {a.coinName} <span style={{ color:'var(--text-3)', fontWeight:400 }}>({a.symbol})</span>
          </p>
          <StatusDot active={a.isActive} triggered={a.triggered} />
        </div>
        <p style={{ fontSize:'12px', color:'var(--text-2)', marginTop:'2px' }}>
          {a.condition === 'below' ? 'Drops below' : 'Rises above'}{' '}
          <span style={{ color: a.condition === 'below' ? 'var(--red)' : 'var(--green)', fontWeight:500 }}>
            ${a.targetPrice.toLocaleString()}
          </span>
        </p>
        {a.triggered && a.triggeredAt && (
          <p style={{ fontSize:'11px', color:'var(--amber)', marginTop:'3px' }}>
            Triggered {new Date(a.triggeredAt).toLocaleString()}
          </p>
        )}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
        {!a.triggered && (
          <button onClick={() => toggleAlert(a._id)}
            style={{ padding:'5px 10px', borderRadius:'7px', fontSize:'11px', fontWeight:500,
                     cursor:'pointer', border:`.5px solid ${a.isActive ? 'var(--green-border)' : 'var(--border-md)'}`,
                     background: a.isActive ? 'var(--green-bg)' : 'var(--bg-input)',
                     color: a.isActive ? 'var(--green)' : 'var(--text-3)',
                     transition:'all var(--dur) var(--ease)' }}>
            {a.isActive ? 'On' : 'Off'}
          </button>
        )}
        <button onClick={() => handleDelete(a._id)} disabled={deleting === a._id}
          style={{ width:'30px', height:'30px', borderRadius:'8px', display:'flex',
                   alignItems:'center', justifyContent:'center', fontSize:'14px',
                   background:'var(--red-bg)', border:'.5px solid var(--red-border)',
                   color:'var(--red)', cursor:'pointer',
                   opacity: deleting === a._id ? .5 : 1 }}>
          🗑
        </button>
      </div>
    </div>
  );

  const Section = ({ title, list, empty }) => (
    list.length > 0 && (
      <div style={{ marginBottom:'2rem' }}>
        <h2 style={{ fontSize:'12px', fontWeight:500, color:'var(--text-3)',
                     textTransform:'uppercase', letterSpacing:'.06em', marginBottom:'12px' }}>
          {title} · {list.length}
        </h2>
        <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
          {list.map(a => <AlertCard key={a._id} a={a} />)}
        </div>
      </div>
    )
  );

  return (
    <div className="page-container" style={{ maxWidth:'640px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'2rem' }}>
        <div>
          <h1 className="page-title">Price Alerts 🔔</h1>
          <p className="page-subtitle">Get notified when coins hit your target price</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary"
          style={{ width:'auto', padding:'10px 18px' }}>
          + New Alert
        </button>
      </div>

      {alerts.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'4rem 2rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔔</div>
          <h3 style={{ color:'var(--text-1)', fontWeight:600, marginBottom:'8px' }}>No alerts yet</h3>
          <p style={{ color:'var(--text-3)', fontSize:'13px', marginBottom:'1.5rem' }}>
            Create your first alert to be notified when a coin reaches your target price.
          </p>
          <button onClick={() => setModalOpen(true)} className="btn-primary"
            style={{ width:'auto', margin:'0 auto', padding:'10px 24px' }}>
            Create first alert
          </button>
        </div>
      ) : (
        <>
          <Section title="Active" list={active} />
          <Section title="Triggered" list={triggered} />
          <Section title="Paused" list={inactive} />
        </>
      )}

      <AlertModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default Alerts;
