import React, { useState } from 'react';
import { advisorService } from '../services/advisor.service';

const SIGNAL_STYLES = {
  'STRONG BUY': { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  'BUY':        { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  'BULLISH':    { bg: 'bg-cyan-500/10',    text: 'text-cyan-400',    border: 'border-cyan-500/20'    },
  'HOLD':       { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  'NEUTRAL':    { bg: 'bg-slate-700/30',   text: 'text-slate-400',   border: 'border-slate-600'      },
  'CAUTION':    { bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  'OVERBOUGHT': { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
};

const ScoreRing = ({ score }) => {
  const colour = score >= 8 ? '#10B981' : score >= 6 ? '#3B82F6' : score >= 4 ? '#F59E0B' : '#EF4444';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1E293B" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.9" fill="none" stroke={colour} strokeWidth="3"
            strokeDasharray={`${(score / 10) * 100} 100`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{score}</span>
          <span className="text-xs text-slate-400">/10</span>
        </div>
      </div>
      <p className="text-slate-400 text-sm mt-2">Portfolio Health</p>
    </div>
  );
};

const SignalBadge = ({ signal }) => {
  const s = SIGNAL_STYLES[signal] || SIGNAL_STYLES.NEUTRAL;
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${s.bg} ${s.text} ${s.border}`}>
      {signal}
    </span>
  );
};

const fmtUSD = (n) =>
  n == null ? '—' : `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;

const fmtChange = (n) => {
  if (n == null) return <span className="text-slate-500">—</span>;
  return (
    <span className={n >= 0 ? 'text-emerald-400' : 'text-red-400'}>
      {n >= 0 ? '▲' : '▼'} {Math.abs(n).toFixed(2)}%
    </span>
  );
};

const Advisor = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const [tab, setTab]         = useState('portfolio'); // 'portfolio' | 'market'

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await advisorService.analyze();
      setResult(data.data);
      setTab('portfolio');
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { summary, ai, marketSignals } = result || {};
  const profitPos = summary?.totalProfit >= 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">AI Portfolio Advisor</h1>
        <p className="text-slate-400 text-sm mt-1">
          Live market signals + portfolio analysis — educational insights, not financial advice.
        </p>
      </div>

      {/* Analyze button — always visible */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="btn-primary w-auto px-10 py-3"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Analyzing…
            </span>
          ) : (
            result ? '🔄 Re-analyze' : '🤖 Analyze My Portfolio'
          )}
        </button>
        {error && <p className="text-red-400 text-sm">{error}</p>}
      </div>

      {/* Loading */}
      {loading && (
        <div className="card flex flex-col items-center py-20 text-center">
          <div className="w-14 h-14 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-6" />
          <p className="text-white font-semibold">Fetching live prices and calculating signals…</p>
          <p className="text-slate-400 text-sm mt-1">This takes a few seconds</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <>
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-slate-800">
            {[
              { id: 'portfolio', label: '📊 My Portfolio' },
              { id: 'market',    label: '🔥 Market Signals' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-blue-500 text-white'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ── PORTFOLIO TAB ── */}
          {tab === 'portfolio' && (
            <div className="space-y-5">

              {/* Health score + stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card flex items-center justify-center">
                  <ScoreRing score={ai.healthScore} />
                </div>
                {[
                  { label: 'Total Invested', value: fmtUSD(summary.totalInvested), sub: 'cost basis' },
                  { label: 'Current Value',  value: fmtUSD(summary.currentValue),  sub: 'live prices' },
                  {
                    label: 'Overall P/L',
                    value: `${profitPos ? '+' : ''}${fmtUSD(summary.totalProfit)}`,
                    sub: `${profitPos ? '+' : ''}${summary.totalProfitPct.toFixed(2)}%`,
                    colour: profitPos ? 'text-emerald-400' : 'text-red-400',
                  },
                ].map(({ label, value, sub, colour = 'text-white' }) => (
                  <div key={label} className="card">
                    <p className="text-xs text-slate-500 mb-1">{label}</p>
                    <p className={`text-2xl font-bold ${colour}`}>{value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>

              {/* Overall analysis */}
              <div className="card">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-white font-semibold">Overall Analysis</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    ai.riskLevel === 'Low'       ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                    ai.riskLevel === 'Medium'    ? 'bg-blue-500/10    text-blue-400    border-blue-500/30'    :
                    ai.riskLevel === 'High'      ? 'bg-amber-500/10   text-amber-400   border-amber-500/30'   :
                                                   'bg-red-500/10     text-red-400     border-red-500/30'
                  }`}>
                    {ai.riskLevel} Risk
                  </span>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{ai.overallAnalysis}</p>
                <p className="text-slate-500 text-xs mt-2 italic">{ai.riskReason}</p>
              </div>

              {/* Your coins with live signals */}
              <div className="card">
                <h3 className="text-white font-semibold mb-4">Your Holdings — Live Signals</h3>
                <div className="space-y-3">
                  {summary.holdings.map(h => {
                    const sig = marketSignals?.find(m => m.coinId === h.coinId);
                    return (
                      <div key={h.coinId} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0 flex-wrap gap-2">
                        <div className="flex items-center gap-3">
                          {sig?.image
                            ? <img src={sig.image} alt={h.symbol} className="w-8 h-8 rounded-full" />
                            : <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">{h.symbol.slice(0,2)}</div>
                          }
                          <div>
                            <p className="text-white font-medium text-sm">{h.coinName}</p>
                            <p className="text-slate-500 text-xs">{h.quantity} {h.symbol} · {h.allocationPct}% of portfolio</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-white text-sm font-medium">{fmtUSD(h.currentPrice)}</p>
                            <p className={`text-xs ${h.profitPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              P/L: {h.profitPct >= 0 ? '+' : ''}{h.profitPct.toFixed(2)}%
                            </p>
                          </div>
                          {sig && <SignalBadge signal={sig.signal} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Best & Worst */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {summary.best && (
                  <div className="card border-emerald-500/20">
                    <p className="text-xs text-slate-500 mb-2">⭐ Best Performer</p>
                    <div className="flex items-center justify-between">
                      <p className="text-white font-semibold">{summary.best.coinName}</p>
                      <span className="text-emerald-400 font-bold text-lg">+{summary.best.profitPct.toFixed(2)}%</span>
                    </div>
                  </div>
                )}
                {summary.worst && summary.best?._id !== summary.worst?._id && (
                  <div className="card border-red-500/20">
                    <p className="text-xs text-slate-500 mb-2">📉 Worst Performer</p>
                    <div className="flex items-center justify-between">
                      <p className="text-white font-semibold">{summary.worst.coinName}</p>
                      <span className="text-red-400 font-bold text-lg">{summary.worst.profitPct.toFixed(2)}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions + Advice */}
              <div className="card">
                <h3 className="text-white font-semibold mb-4">💡 Suggestions</h3>
                <ul className="space-y-3">
                  {ai.diversificationSuggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</span>
                      <p className="text-slate-300 text-sm leading-relaxed">{s}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card border-blue-500/20 bg-blue-500/5">
                <h3 className="text-white font-semibold mb-2">📌 Advice</h3>
                <p className="text-slate-300 text-sm leading-relaxed">{ai.investmentAdvice}</p>
              </div>

              <div className="card border-emerald-500/20 bg-emerald-500/5">
                <h3 className="text-white font-semibold mb-2">🌱 In Simple Terms</h3>
                <p className="text-slate-300 text-sm leading-relaxed">{ai.beginnerExplanation}</p>
              </div>

              <p className="text-center text-xs text-slate-600 pb-2">
                Educational content only — not financial advice. Always do your own research.
              </p>
            </div>
          )}

          {/* ── MARKET SIGNALS TAB ── */}
          {tab === 'market' && (
            <div className="space-y-4">
              <p className="text-slate-400 text-sm">
                Live buy/sell signals for the top 20 coins based on 24h and 7-day price momentum.
              </p>

              {/* Signal legend */}
              <div className="flex flex-wrap gap-2 mb-2">
                {Object.entries(SIGNAL_STYLES).map(([signal, s]) => (
                  <span key={signal} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${s.bg} ${s.text} ${s.border}`}>
                    {signal}
                  </span>
                ))}
              </div>

              <div className="card p-0 overflow-hidden">
                {/* Table header */}
                <div className="grid grid-cols-[2rem_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3
                                bg-[#0A0E1A] border-b border-slate-800 text-xs text-slate-500 font-medium">
                  <span>#</span>
                  <span>Coin</span>
                  <span className="text-right">Price</span>
                  <span className="text-right">24h</span>
                  <span className="text-right">7d</span>
                  <span className="text-right">Signal</span>
                </div>

                {marketSignals?.map((coin, i) => (
                  <div key={coin.coinId}
                    className="grid grid-cols-[2rem_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4
                               border-b border-slate-800/50 last:border-0
                               hover:bg-slate-800/20 transition-colors items-center">
                    <span className="text-slate-500 text-sm">{i + 1}</span>

                    <div className="flex items-center gap-2">
                      {coin.image && <img src={coin.image} alt={coin.coinName} className="w-7 h-7 rounded-full" />}
                      <div>
                        <p className="text-white text-sm font-medium">{coin.coinName}</p>
                        <p className="text-slate-500 text-xs">{coin.symbol}</p>
                      </div>
                    </div>

                    <p className="text-white text-sm font-medium text-right">
                      ${coin.price?.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                    </p>
                    <p className="text-sm text-right">{fmtChange(coin.change24h)}</p>
                    <p className="text-sm text-right">{fmtChange(coin.change7d)}</p>

                    <div className="flex justify-end">
                      <SignalBadge signal={coin.signal} />
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-center text-xs text-slate-600 pb-2">
                Signals are based on price momentum only — not financial advice.
              </p>
            </div>
          )}
        </>
      )}

      {/* Empty state — before first analysis */}
      {!result && !loading && (
        <div className="card flex flex-col items-center py-20 text-center">
          <div className="text-5xl mb-5">🤖</div>
          <h2 className="text-xl font-bold text-white mb-2">Ready to analyze your portfolio</h2>
          <p className="text-slate-400 text-sm max-w-sm">
            Get live buy/sell signals for top 20 coins plus a full breakdown of your portfolio performance.
          </p>
        </div>
      )}
    </div>
  );
};

export default Advisor;
