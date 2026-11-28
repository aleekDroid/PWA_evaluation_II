import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { syncOfflineTickets } from '../services/ticketService';

export const OfflineBadge = ({ onSyncComplete }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      setSyncing(true);
      try {
        const count = await syncOfflineTickets();
        if (count > 0) {
          setSyncMessage(`¡Se sincronizaron ${count} ticket(s) creados sin conexión!`);
          setTimeout(() => setSyncMessage(null), 5000);
          if (onSyncComplete) onSyncComplete();
        }
      } catch (err) {
        console.error('Error al sincronizar tickets offline:', err);
      } finally {
        setSyncing(false);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onSyncComplete]);

  if (isOnline && !syncMessage && !syncing) return null;

  return (
    <div className="w-full">
      {!isOnline && (
        <div className="bg-slate-800 text-amber-300 text-xs px-4 py-2.5 flex items-center justify-between border-b border-slate-700 shadow-inner">
          <div className="flex items-center space-x-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Modo sin conexión:</strong> Navegando con datos locales de IndexedDB. Los tickets nuevos se guardarán offline.
            </span>
          </div>
        </div>
      )}

      {syncing && (
        <div className="bg-indigo-900 text-indigo-100 text-xs px-4 py-2 flex items-center space-x-2 border-b border-indigo-700">
          <RefreshCw className="w-4 h-4 text-indigo-300 animate-spin shrink-0" />
          <span>Sincronizando tickets almacenados localmente con Supabase...</span>
        </div>
      )}

      {syncMessage && (
        <div className="bg-emerald-800 text-emerald-100 text-xs px-4 py-2.5 flex items-center space-x-2 border-b border-emerald-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}
    </div>
  );
};

export default OfflineBadge;
