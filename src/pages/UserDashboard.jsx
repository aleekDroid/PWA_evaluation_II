import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, RefreshCw, Ticket, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import OfflineBadge from '../components/OfflineBadge';
import TicketCard from '../components/TicketCard';
import NewTicketModal from '../components/NewTicketModal';
import { fetchTickets, createTicket, deleteTicket } from '../services/ticketService';

export const UserDashboard = ({ profile, onLogout }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTickets(profile?.id, false);
      setTickets(data);
    } catch (err) {
      setError('No se pudieron cargar los tickets. Mostrando datos en caché.');
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleCreateTicket = async ({ subject, description }) => {
    const res = await createTicket({
      userId: profile.id,
      userName: profile.name,
      subject,
      description
    });

    setTickets((prev) => [res.data, ...prev]);
  };

  const handleDeleteTicket = async (ticketId) => {
    if (window.confirm('¿Estás seguro de eliminar este ticket?')) {
      try {
        await deleteTicket(ticketId);
        setTickets((prev) => prev.filter((t) => t.id !== ticketId && t.tempId !== ticketId));
      } catch (err) {
        alert('Error al eliminar ticket: ' + err.message);
      }
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus = filterStatus === 'Todos' || ticket.status === filterStatus;
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar profile={profile} onLogout={onLogout} />
      <OfflineBadge onSyncComplete={loadTickets} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Title Section */}
        <div className="md:flex md:items-center md:justify-between mb-8 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Mis Solicitudes de Ticket
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Bienvenido, <strong className="text-slate-800">{profile?.name}</strong>. Consulta el estado de tus reportes de soporte técnico.
            </p>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-3">
            <button
              onClick={loadTickets}
              className="p-2.5 rounded-xl text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-sm"
              title="Recargar tickets"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Ticket</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Filters and Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Pills Filter */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 md:pb-0">
            {['Todos', 'Pendiente', 'En proceso', 'Completado'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  filterStatus === status
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Buscar por asunto o contenido..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
            />
          </div>
        </div>

        {/* Tickets Grid */}
        {loading && tickets.length === 0 ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-8 h-8 mx-auto text-indigo-500 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-600">Cargando solicitudes...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center my-8">
            <Ticket className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-800">No se encontraron tickets</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              {searchTerm || filterStatus !== 'Todos'
                ? 'No hay registros que coincidan con los filtros aplicados.'
                : 'Aún no has registrado ninguna solicitud de soporte.'}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar mi primer ticket</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id || ticket.tempId}
                ticket={ticket}
                isAdmin={false}
                onDelete={handleDeleteTicket}
              />
            ))}
          </div>
        )}
      </main>

      <NewTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTicket}
        userName={profile?.name}
      />
    </div>
  );
};

export default UserDashboard;
