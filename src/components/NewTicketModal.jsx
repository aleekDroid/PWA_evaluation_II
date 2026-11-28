import React, { useState } from 'react';
import { X, Send, User, Calendar, AlertCircle } from 'lucide-react';

export const NewTicketModal = ({ isOpen, onClose, onSubmit, userName }) => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError('Por favor ingresa un asunto para el ticket.');
      return;
    }
    if (!description.trim()) {
      setError('Por favor ingresa una descripción de la incidencia.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSubmit({ subject: subject.trim(), description: description.trim() });
      setSubject('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(err.message || 'Error al guardar el ticket.');
    } finally {
      setLoading(false);
    }
  };

  const currentDate = new Date().toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Registrar Nuevo Ticket</h2>
            <p className="text-xs text-slate-500">Ingresa los detalles de la incidencia técnica</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Read-only User & Date info */}
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs">
            <div className="flex items-center space-x-2 text-slate-600">
              <User className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400">Solicitante</span>
                <span className="font-semibold text-slate-800">{userName || 'Usuario Autenticado'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-slate-600">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400">Fecha y Hora</span>
                <span className="font-semibold text-slate-800">{currentDate}</span>
              </div>
            </div>
          </div>

          {/* Asunto */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Asunto <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Error de conexión a la impresora o sistema"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Descripción de la incidencia <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Explica detalladamente qué problema ocurre o qué ayuda necesitas..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center space-x-2 px-5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <span>Guardando...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Crear Ticket</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTicketModal;
