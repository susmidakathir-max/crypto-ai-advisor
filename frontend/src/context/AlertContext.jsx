import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { alertService } from '../services/alert.service';
import { marketService } from '../services/market.service';
import { useToast } from '../components/Toast';
import { useAuth } from './AuthContext';

const AlertCtx = createContext(null);

export const AlertProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { add: toast } = useToast();
  const [alerts, setAlerts]       = useState([]);
  const [triggered, setTriggered] = useState(0); // bell badge count
  const intervalRef = useRef(null);

  const loadAlerts = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await alertService.getAll();
      setAlerts(res.data || []);
      setTriggered((res.data || []).filter(a => a.triggered).length);
    } catch { /* silent */ }
  }, [isAuthenticated]);

  // Poll prices and check alerts every 60 s
  const pollAlerts = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const activeAlerts = alerts.filter(a => a.isActive && !a.triggered);
      if (!activeAlerts.length) return;
      const coinIds = [...new Set(activeAlerts.map(a => a.coinId))];
      const { data: liveCoins } = await marketService.getPricesForCoins(coinIds);
      const prices = {};
      liveCoins.forEach(c => { prices[c.id] = c.current_price; });
      const { fired } = await alertService.check(prices);
      if (fired?.length) {
        fired.forEach(a => {
          toast(
            `🚨 ${a.coinName} is ${a.condition} $${a.targetPrice.toLocaleString()} — now $${a.currentPrice?.toLocaleString()}`,
            a.condition === 'below' ? 'warning' : 'success'
          );
        });
        setTriggered(n => n + fired.length);
        loadAlerts();
      }
    } catch { /* silent */ }
  }, [isAuthenticated, alerts, toast, loadAlerts]);

  useEffect(() => { loadAlerts(); }, [loadAlerts]);

  useEffect(() => {
    if (!isAuthenticated) return;
    intervalRef.current = setInterval(pollAlerts, 60000);
    return () => clearInterval(intervalRef.current);
  }, [isAuthenticated, pollAlerts]);

  const addAlert = async (data) => {
    const res = await alertService.create(data);
    setAlerts(p => [res.data, ...p]);
    return res;
  };
  const removeAlert = async (id) => {
    await alertService.delete(id);
    setAlerts(p => p.filter(a => a._id !== id));
  };
  const toggleAlert = async (id) => {
    const res = await alertService.toggle(id);
    setAlerts(p => p.map(a => a._id === id ? res.data : a));
  };
  const clearBadge = () => setTriggered(0);

  return (
    <AlertCtx.Provider value={{ alerts, triggered, addAlert, removeAlert, toggleAlert, loadAlerts, clearBadge }}>
      {children}
    </AlertCtx.Provider>
  );
};

export const useAlerts = () => {
  const ctx = useContext(AlertCtx);
  if (!ctx) throw new Error('useAlerts must be inside AlertProvider');
  return ctx;
};
