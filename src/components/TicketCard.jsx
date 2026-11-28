import React from 'react';
import { Calendar, User, Clock, Trash2, Edit3, WifiOff, CheckCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';

export const TicketCard = ({
  ticket,
  isAdmin = false,
  onStatusChange,
  onEdit,
  onDelete
}) => {
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const calculateResolutionTime = (created, resolved) => {
    if (!created || !resolved) return null;
    const startDate = new Date(created);
    const endDate = new Date(resolved);
    const diffMs = endDate - startDate;
    if (diffMs <= 0) return 'Inmediato';

    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h`;
    }
    if (hours > 0) {
      const remainingMins = minutes % 60;
      return `${hours}h ${remainingMins}m`;
    }
    return `${minutes} min`;
  };

  const resolutionTime = calculateResolutionTime(ticket.created_at, ticket.resolved_at);

  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between ${ticket.isOffline ? 'border-amber-300 bg-amber-50/30' : ''}`}>
      <div>
        {/* Top Header: User Name & Status Badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-700 truncate max-w-[180px]" title={ticket.user_name}>
              {ticket.user_name}
            </span>
            {ticket.isOffline && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 border border-amber-300">
                <WifiOff className="w-3 h-3 mr-1" /> Offline
              </span>
            )}
          </div>
          <StatusBadge status={ticket.status} />
        </div>

        {/* Asunto (Subject) */}
        <h3 className="text-base font-bold text-slate-900 mb-2 line-clamp-2 leading-snug">
          {ticket.subject}
        </h3>

        {/* Descripción */}
        <p className="text-sm text-slate-600 mb-4 whitespace-pre-line line-clamp-4">
          {ticket.description}
        </p>
      </div>

      {/* Card Footer Info & Controls */}
      <div className="pt-4 border-t border-slate-100 space-y-2">
        {/* Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-500">
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Solicitud: <strong className="text-slate-700">{formatDate(ticket.created_at)}</strong></span>
          </div>

          {ticket.resolved_at && (
            <div className="flex items-center space-x-1.5 text-emerald-700">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Resolución: <strong>{formatDate(ticket.resolved_at)}</strong></span>
            </div>
          )}
        </div>

        {/* Time Elapsed Metric */}
        {ticket.status === 'Completado' && resolutionTime && (
          <div className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md inline-flex items-center space-x-1 border border-emerald-200">
            <Clock className="w-3 h-3 text-emerald-600" />
            <span>Tiempo de respuesta: {resolutionTime}</span>
          </div>
        )}

        {/* Admin or User Actions */}
        <div className="flex items-center justify-between pt-2 mt-1">
          {isAdmin && onStatusChange ? (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 font-medium">Estado:</span>
              <select
                value={ticket.status}
                onChange={(e) => onStatusChange(ticket.id, e.target.value)}
                className="text-xs rounded-lg border-slate-300 bg-slate-50 py-1 px-2 font-medium text-slate-700 focus:ring-indigo-500 focus:border-indigo-500 border"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En proceso">En proceso</option>
                <option value="Completado">Completado</option>
              </select>
            </div>
          ) : <div />}

          <div className="flex items-center space-x-1">
            {onEdit && (
              <button
                onClick={() => onEdit(ticket)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                title="Editar ticket"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(ticket.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Eliminar ticket"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
