import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlerts } from '../context/AlertContext';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/portfolio',  label: 'Portfolio',  icon: '💼' },
  { to: '/market',     label: 'Market',     icon: '📈' },
  { to: '/advisor',    label: 'AI Advisor', icon: '🤖' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { triggered, clearBadge } = useAlerts();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() || '?';

  return (
    <nav style={{ position:'sticky', top:0, zIndex:50,
                  background:'rgba(2,8,23,.85)', backdropFilter:'blur(12px)',
                  borderBottom:'.5px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div style={{ display:'flex', alignItems:'center', height:'60px', gap:'8px' }}>

          {/* Logo */}
          <Link to="/dashboard" style={{ display:'flex', alignItems:'center', gap:'8px',
                                          textDecoration:'none', marginRight:'8px' }}>
            <div style={{ width:'32px', height:'32px', borderRadius:'10px',
                          background:'var(--gradient-brand)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:'16px', boxShadow:'0 0 12px rgba(59,130,246,.35)' }}>₿</div>
            <span style={{ fontWeight:600, fontSize:'15px', color:'var(--text-1)',
                           letterSpacing:'-.01em' }}>
              Crypto<span style={{ color:'var(--blue)' }}>AI</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div style={{ display:'flex', alignItems:'center', gap:'2px', flex:1 }}
               className="hidden md:flex">
            {NAV.map(({ to, label }) => {
              const active = pathname.startsWith(to);
              return (
                <Link key={to} to={to}
                  style={{ padding:'6px 12px', borderRadius:'8px', fontSize:'13px',
                           fontWeight: active ? 500 : 400,
                           color: active ? 'var(--text-1)' : 'var(--text-2)',
                           background: active ? 'rgba(59,130,246,.1)' : 'transparent',
                           textDecoration:'none',
                           transition:'all var(--dur) var(--ease)', border:'none' }}
                  onMouseEnter={e => { if(!active) e.target.style.color='var(--text-1)'; }}
                  onMouseLeave={e => { if(!active) e.target.style.color='var(--text-2)'; }}
                >
                  {label}
                </Link>
              );
            })}
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginLeft:'auto' }}>
            {/* Bell */}
            <Link to="/alerts" onClick={clearBadge}
              style={{ position:'relative', width:'36px', height:'36px', borderRadius:'10px',
                       display:'flex', alignItems:'center', justifyContent:'center',
                       background: triggered ? 'var(--amber-bg)' : 'transparent',
                       border:`.5px solid ${triggered ? 'var(--amber-border)' : 'var(--border)'}`,
                       textDecoration:'none', transition:'all var(--dur) var(--ease)', fontSize:'16px' }}>
              🔔
              {triggered > 0 && (
                <span style={{ position:'absolute', top:'-4px', right:'-4px',
                               background:'var(--red)', color:'#fff',
                               borderRadius:'999px', fontSize:'10px', fontWeight:700,
                               minWidth:'16px', height:'16px', padding:'0 4px',
                               display:'flex', alignItems:'center', justifyContent:'center',
                               border:'2px solid #020817' }}>
                  {triggered > 9 ? '9+' : triggered}
                </span>
              )}
            </Link>

            {/* Avatar dropdown */}
            <div style={{ position:'relative' }}>
              <button onClick={() => setMenuOpen(o => !o)}
                style={{ display:'flex', alignItems:'center', gap:'8px', padding:'4px 8px 4px 4px',
                         borderRadius:'10px', background:'transparent',
                         border:`.5px solid ${menuOpen ? 'var(--border-lg)' : 'var(--border)'}`,
                         cursor:'pointer', transition:'all var(--dur) var(--ease)' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <div style={{ width:'28px', height:'28px', borderRadius:'8px',
                              background:'var(--gradient-brand)',
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontSize:'11px', fontWeight:700, color:'#fff' }}>
                  {initials}
                </div>
                <span style={{ fontSize:'13px', color:'var(--text-2)', maxWidth:'100px',
                               overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis' }}
                      className="hidden sm:block">
                  {user?.name?.split(' ')[0]}
                </span>
                <span style={{ fontSize:'10px', color:'var(--text-3)' }}>▾</span>
              </button>

              {menuOpen && (
                <div className="animate-scale-in"
                  style={{ position:'absolute', right:0, top:'calc(100% + 8px)',
                           background:'var(--bg-card)', border:'.5px solid var(--border-md)',
                           borderRadius:'var(--radius)', padding:'6px',
                           minWidth:'160px', boxShadow:'var(--shadow-modal)', zIndex:100 }}>
                  <div style={{ padding:'8px 10px 10px', borderBottom:'.5px solid var(--border)',
                                marginBottom:'6px' }}>
                    <p style={{ fontSize:'13px', fontWeight:500, color:'var(--text-1)' }}>{user?.name}</p>
                    <p style={{ fontSize:'11px', color:'var(--text-3)', marginTop:'2px' }}>{user?.email}</p>
                  </div>
                  <Link to="/alerts" onClick={() => { clearBadge(); setMenuOpen(false); }}
                    style={{ display:'flex', alignItems:'center', gap:'8px',
                             padding:'8px 10px', borderRadius:'8px', fontSize:'13px',
                             color:'var(--text-2)', textDecoration:'none',
                             transition:'all var(--dur) var(--ease)' }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.05)'; e.currentTarget.style.color='var(--text-1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--text-2)'; }}>
                    🔔 Alerts {triggered > 0 && <span style={{ background:'var(--red)', color:'#fff', borderRadius:'999px', fontSize:'10px', padding:'1px 5px' }}>{triggered}</span>}
                  </Link>
                  <button onClick={() => { setMenuOpen(false); handleLogout(); }}
                    style={{ display:'flex', alignItems:'center', gap:'8px',
                             width:'100%', padding:'8px 10px', borderRadius:'8px',
                             fontSize:'13px', color:'var(--red)', background:'none',
                             border:'none', cursor:'pointer', textAlign:'left',
                             transition:'all var(--dur) var(--ease)' }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--red-bg)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    🚪 Sign out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(false)}
              className="md:hidden btn-ghost"
              style={{ padding:'6px', fontSize:'18px' }}>☰</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
