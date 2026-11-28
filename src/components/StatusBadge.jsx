import React from 'react';
import { Clock, Hourglass, CheckCircle2 } from 'lucide-react';

export const StatusBadge = ({ status }) => {
  switch (status) {
    case 'Pendiente':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 shadow-sm">
          <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
          Pendiente
        </span>
      );
    case 'En proceso':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300 shadow-sm">
          <Hourglass className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
          En proceso
        </span>
      );
    case 'Completado':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
          Completado
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
          {status}
        </span>
      );
  }
};

export default StatusBadge;
