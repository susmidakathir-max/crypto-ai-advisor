import React, { useState, useEffect } from 'react';
import { marketService } from '../services/market.service';

const fmt = (n) =>
  n >= 1e9
    ? `$${(n / 1e9).toFixed(2)}B`
    : n >= 1e6
    ? `$${(n / 1e6).toFixed(2)}M`
    : `$${n?.toLocaleString('en-US', { maximumFractionDigits: 2 }) ?? '—'}`;

const PriceChange = ({ value }) => {
  if (value == null) return <span className="text-slate-500">—</span>;
  const positive = value >= 0;
  return (
    <span className={positive ? 'text-emerald-400' : 'text-red-400'}>
      {positive ? '▲' : '▼'} {Math.abs(value).toFixed(2)}%
    </span>
  );
};

const Market = () => {
  const [coins, setCoins]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [searchRes, setSearchRes] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await marketService.getTop20();
        setCoins(data.data);
      } catch {
        setError('Failed to fetch market data. Try again later.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Debounced search
  useEffect(() => {
    if (!search.trim()) { setSearchRes([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await marketService.search(search);
        setSearchRes(res.data || []);
      } catch {
        setSearchRes([]);
      } finally {
        setSearching(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const displayCoins = search.trim() ? [] : coins;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Market</h1>
          <p className="text-slate-400 text-sm mt-1">Live prices from CoinGecko</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
          <input
            type="text"
            placeholder="Search coins…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 text-sm"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Search Results */}
      {search.trim() && (
        <div className="mb-6">
          <h2 className="text-slate-400 text-sm font-medium mb-3">
            Search results for "{search}"
          </h2>
          {searching ? (
            <p className="text-slate-500 text-sm">Searching…</p>
          ) : searchRes.length === 0 ? (
            <p className="text-slate-500 text-sm">No coins found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {searchRes.map(coin => (
                <div key={coin.id} className="card flex items-center gap-3">
                  {coin.thumb && (
                    <img src={coin.thumb} alt={coin.name} className="w-8 h-8 rounded-full" />
                  )}
                  <div>
                    <p className="text-white text-sm font-medium">{coin.name}</p>
                    <p className="text-slate-500 text-xs">{coin.symbol?.toUpperCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Top Coins Table */}
      {!search.trim() && (
        loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <p className="text-slate-400 text-sm">Fetching live prices…</p>
            </div>
          </div>
        ) : (
          <div className="card p-0 overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[2rem_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3
                            bg-[#0A0E1A] border-b border-slate-800 text-xs text-slate-500 font-medium">
              <span>#</span>
              <span>Coin</span>
              <span className="text-right">Price</span>
              <span className="text-right">24h</span>
              <span className="text-right">7d</span>
              <span className="text-right">Market Cap</span>
            </div>

            {/* Table rows */}
            {displayCoins.map((coin, i) => (
              <div
                key={coin.id}
                className="grid grid-cols-[2rem_1fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4
                           border-b border-slate-800/50 last:border-0
                           hover:bg-slate-800/30 transition-colors items-center"
              >
                <span className="text-slate-500 text-sm">{i + 1}</span>

                {/* Coin name */}
                <div className="flex items-center gap-3">
                  {coin.image && (
                    <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" />
                  )}
                  <div>
                    <p className="text-white text-sm font-medium">{coin.name}</p>
                    <p className="text-slate-500 text-xs">{coin.symbol?.toUpperCase()}</p>
                  </div>
                </div>

                {/* Price */}
                <p className="text-white text-sm font-medium text-right">
                  ${coin.current_price?.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                </p>

                {/* 24h */}
                <p className="text-sm text-right">
                  <PriceChange value={coin.price_change_percentage_24h} />
                </p>

                {/* 7d */}
                <p className="text-sm text-right">
                  <PriceChange value={coin.price_change_percentage_7d_in_currency} />
                </p>

                {/* Market cap */}
                <p className="text-slate-300 text-sm text-right">{fmt(coin.market_cap)}</p>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default Market;
