import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { portfolioService } from '../services/portfolio.service';
import { marketService } from '../services/market.service';
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const $ = (n) => `$${Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;

const MetricCard = ({ label, value, sub, positive, icon, glow }) => (
  <div className={`card ${glow ? (positive === false ? 'card-glow-red' : positive ? 'card-glow-green' : '') : ''}`}
    style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
      <span style={{ fontSize:'12px', color:'var(--text-3)', fontWeight:500,
                     textTransform:'uppercase', letterSpacing:'.06em' }}>{label}</span>
      <span style={{ fontSize:'20px' }}>{icon}</span>
    </div>
    <p style={{ fontSize:'22px', fontWeight:700,
                color: positive === true ? 'var(--green)' : positive === false ? 'var(--red)' : 'var(--text-1)' }}>
      {value}
    </p>
    {sub && <p style={{ fontSize:'12px', color: positive === true ? 'var(--green)' : positive === false ? 'var(--red)' : 'var(--text-3)' }}>{sub}</p>}
  </div>
);

const CHART_COLORS = ['#3B82F6','#06B6D4','#10B981','#8B5CF6','#F59E0B','#EF4444','#EC4899','#14B8A6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-card)', border:'.5px solid var(--border-md)',
                  borderRadius:'var(--radius-sm)', padding:'10px 14px', fontSize:'12px' }}>
      <p style={{ color:'var(--text-3)', marginBottom:'4px' }}>{label}</p>
      {payload.map((p,i) => (
        <p key={i} style={{ color:p.color, fontWeight:500 }}>{p.name}: {typeof p.value === 'number' ? $(p.value) : p.value}</p>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [enriched, setEnriched]   = useState([]);
  const [history, setHistory]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [lastUpdated, setLast]    = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: raw } = await portfolioService.getAll();
        if (!raw.length) { setLoading(false); return; }

        const coinIds = [...new Set(raw.map(h => h.coinId))];
        const [{ data: liveData }, histRes] = await Promise.all([
          marketService.getPricesForCoins(coinIds),
          marketService.getHistory(coinIds, 30).catch(() => ({ data: [] })),
        ]);

        const priceMap = {};
        liveData.forEach(c => { priceMap[c.id] = c; });

        const enrichedList = raw.map(h => {
          const live = priceMap[h.coinId];
          const currentPrice = live?.current_price ?? h.buyPrice;
          const invested = h.quantity * h.buyPrice;
          const current  = h.quantity * currentPrice;
          const profit   = current - invested;
          const profitPct = invested > 0 ? (profit / invested) * 100 : 0;
          const alloc = 0;
          return { ...h, currentPrice, invested, current, profit, profitPct, alloc };
        });

        const totalCurrent = enrichedList.reduce((s,h) => s + h.current, 0);
        enrichedList.forEach(h => { h.alloc = totalCurrent > 0 ? (h.current / totalCurrent) * 100 : 0; });
        setEnriched(enrichedList);

        // Build portfolio history from per-coin history
        if (histRes.data?.length) {
          const coinHistMap = {};
          histRes.data.forEach(({ coinId, prices }) => { coinHistMap[coinId] = prices; });
          const holdingMap = {};
          raw.forEach(h => { holdingMap[h.coinId] = h.quantity; });

          const refPrices = histRes.data[0]?.prices || [];
          const chartData = refPrices.map(([ts], i) => {
            let total = 0;
            histRes.data.forEach(({ coinId, prices }) => {
              const price = prices[i]?.[1] ?? 0;
              total += (holdingMap[coinId] || 0) * price;
            });
            return {
              date: new Date(ts).toLocaleDateString('en-US',{month:'short',day:'numeric'}),
              value: parseFloat(total.toFixed(2)),
            };
          });
          setHistory(chartData);
        }
        setLast(new Date());
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const totalInvested = enriched.reduce((s,h) => s + h.invested, 0);
  const currentValue  = enriched.reduce((s,h) => s + h.current, 0);
  const totalProfit   = currentValue - totalInvested;
  const profitPct     = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
  const profitPos     = totalProfit >= 0;
  const sorted        = [...enriched].sort((a,b) => b.profitPct - a.profitPct);
  const best          = sorted[0];
  const worst         = sorted[sorted.length - 1];

  const pieData = enriched.map(h => ({ name: h.symbol, value: parseFloat(h.alloc.toFixed(1)) }));
  const barData = enriched.map(h => ({ name: h.symbol, pnl: parseFloat(h.profit.toFixed(2)), pct: parseFloat(h.profitPct.toFixed(2)) }));

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', flexDirection:'column', gap:'12px' }}>
      <div className="spinner" style={{ width:'36px', height:'36px', borderWidth:'3px' }} />
      <p style={{ color:'var(--text-3)', fontSize:'13px' }}>Loading dashboard…</p>
    </div>
  );

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'2rem', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'26px', fontWeight:700, color:'var(--text-1)' }}>
            Good day, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color:'var(--text-3)', fontSize:'13px', marginTop:'4px' }}>
            {lastUpdated ? `Live data · updated ${lastUpdated.toLocaleTimeString()}` : 'Add holdings to get started'}
          </p>
        </div>
        {enriched.length > 0 && (
          <Link to="/advisor" className="btn-primary" style={{ width:'auto', padding:'10px 20px', textDecoration:'none' }}>
            🤖 AI Analyze
          </Link>
        )}
      </div>

      {enriched.length === 0 ? (
        <div className="card" style={{ textAlign:'center', padding:'5rem 2rem' }}>
          <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>₿</div>
          <h2 style={{ fontWeight:700, color:'var(--text-1)', marginBottom:'8px' }}>No holdings yet</h2>
          <p style={{ color:'var(--text-3)', fontSize:'13px', marginBottom:'1.5rem' }}>Add crypto to see live metrics and charts.</p>
          <Link to="/portfolio" className="btn-primary" style={{ width:'auto', margin:'0 auto', padding:'10px 28px', textDecoration:'none', display:'inline-flex' }}>
            Go to Portfolio
          </Link>
        </div>
      ) : (
        <>
          {/* Metric cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'12px', marginBottom:'1.5rem' }}>
            <MetricCard icon="💰" label="Invested"      value={$(totalInvested)}  sub="cost basis" />
            <MetricCard icon="📈" label="Current Value" value={$(currentValue)}   sub="live prices" />
            <MetricCard icon={profitPos?'🚀':'📉'} label="Total P/L"
              value={`${profitPos?'+':''}${$(totalProfit)}`}
              sub={`${profitPos?'+':''}${profitPct.toFixed(2)}%`}
              positive={profitPos} glow />
            <MetricCard icon="🏦" label="Holdings" value={enriched.length}
              sub={`${new Set(enriched.map(h=>h.coinId)).size} coins`} />
          </div>

          {/* 30-day area chart */}
          {history.length > 2 && (
            <div className="card" style={{ marginBottom:'1.5rem' }}>
              <p style={{ fontSize:'13px', fontWeight:500, color:'var(--text-2)', marginBottom:'1.25rem' }}>
                Portfolio Value — 30 days
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={history} margin={{ top:0, right:0, bottom:0, left:0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#3B82F6" stopOpacity={.25} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize:11, fill:'#475569' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize:11, fill:'#475569' }} tickLine={false} axisLine={false}
                    tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" name="Value" stroke="#3B82F6"
                    strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r:4, fill:'#3B82F6' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie + Bar side by side */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'1.5rem' }}
               className="flex-col-mobile">
            {/* Allocation pie */}
            <div className="card">
              <p style={{ fontSize:'13px', fontWeight:500, color:'var(--text-2)', marginBottom:'1.25rem' }}>Allocation</p>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                    paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v.toFixed(1)}%`,'Allocation']}
                    contentStyle={{ background:'var(--bg-card)', border:'.5px solid var(--border-md)',
                                    borderRadius:'8px', fontSize:'12px' }} />
                  <Legend wrapperStyle={{ fontSize:'12px', color:'var(--text-2)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* P/L bar chart */}
            <div className="card">
              <p style={{ fontSize:'13px', fontWeight:500, color:'var(--text-2)', marginBottom:'1.25rem' }}>P/L per coin</p>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={barData} margin={{ top:0, right:0, bottom:0, left:0 }}>
                  <XAxis dataKey="name" tick={{ fontSize:11, fill:'#475569' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize:11, fill:'#475569' }} tickLine={false} axisLine={false}
                    tickFormatter={v => `${v>0?'+':''}${v.toFixed(0)}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="pct" name="P/L %" radius={[4,4,0,0]}>
                    {barData.map((d,i) => <Cell key={i} fill={d.pct >= 0 ? '#10B981' : '#EF4444'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Best / Worst */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'1.5rem' }}>
            {best && (
              <div className="card card-glow-green">
                <p style={{ fontSize:'11px', color:'var(--text-3)', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'.05em' }}>⭐ Best performer</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <p style={{ fontWeight:600, color:'var(--text-1)' }}>{best.coinName}</p>
                    <p style={{ fontSize:'12px', color:'var(--text-3)' }}>{best.quantity} {best.symbol}</p>
                  </div>
                  <span style={{ color:'var(--green)', fontWeight:700, fontSize:'18px' }}>
                    +{best.profitPct.toFixed(2)}%
                  </span>
                </div>
              </div>
            )}
            {worst && best?._id !== worst?._id && (
              <div className="card card-glow-red">
                <p style={{ fontSize:'11px', color:'var(--text-3)', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'.05em' }}>📉 Worst performer</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <p style={{ fontWeight:600, color:'var(--text-1)' }}>{worst.coinName}</p>
                    <p style={{ fontSize:'12px', color:'var(--text-3)' }}>{worst.quantity} {worst.symbol}</p>
                  </div>
                  <span style={{ color:'var(--red)', fontWeight:700, fontSize:'18px' }}>
                    {worst.profitPct.toFixed(2)}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Holdings table */}
          <div className="card" style={{ padding:0, overflow:'hidden' }}>
            <div style={{ padding:'1rem 1.25rem', borderBottom:'.5px solid var(--border)',
                          display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <p style={{ fontWeight:500, color:'var(--text-1)' }}>Holdings</p>
              <Link to="/portfolio" style={{ fontSize:'13px', color:'var(--blue)', textDecoration:'none' }}>Manage →</Link>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr',
                          padding:'.5rem 1.25rem', borderBottom:'.5px solid var(--border)' }}>
              {['Coin','Price','Invested','P/L'].map(h => (
                <span key={h} style={{ fontSize:'11px', color:'var(--text-3)', fontWeight:500,
                                       textTransform:'uppercase', letterSpacing:'.06em',
                                       textAlign: h === 'Coin' ? 'left' : 'right' }}>{h}</span>
              ))}
            </div>
            {enriched.map(h => (
              <div key={h._id} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr',
                                        padding:'.875rem 1.25rem', borderBottom:'.5px solid var(--border)',
                                        transition:'background var(--dur) var(--ease)' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.025)'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                  <div style={{ width:'34px', height:'34px', borderRadius:'10px', flexShrink:0,
                                background:'var(--gradient-brand)', display:'flex',
                                alignItems:'center', justifyContent:'center',
                                fontSize:'11px', fontWeight:700, color:'#fff' }}>
                    {h.symbol.slice(0,3)}
                  </div>
                  <div>
                    <p style={{ fontSize:'13px', fontWeight:500, color:'var(--text-1)' }}>{h.coinName}</p>
                    <p style={{ fontSize:'11px', color:'var(--text-3)' }}>{h.quantity} {h.symbol}</p>
                  </div>
                </div>
                <p style={{ fontSize:'13px', color:'var(--text-1)', textAlign:'right', alignSelf:'center' }}>
                  ${h.currentPrice?.toLocaleString('en-US',{maximumFractionDigits:4})}
                </p>
                <p style={{ fontSize:'13px', color:'var(--text-2)', textAlign:'right', alignSelf:'center' }}>
                  {$(h.invested)}
                </p>
                <p style={{ fontSize:'13px', fontWeight:500, textAlign:'right', alignSelf:'center',
                            color: h.profitPct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {h.profitPct >= 0 ? '+' : ''}{h.profitPct.toFixed(2)}%
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
