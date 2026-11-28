import React, { useState, useEffect, useCallback } from 'react';
import {
  Clock,
  Hourglass,
  CheckCircle2,
  Users,
  Search,
  RefreshCw,
  Plus,
  Shield,
  User,
  Trash2,
  Edit3,
  Ticket
} from 'lucide-react';
import Navbar from '../components/Navbar';
import OfflineBadge from '../components/OfflineBadge';
import TicketCard from '../components/TicketCard';
import UserModal from '../components/UserModal';
import NewTicketModal from '../components/NewTicketModal';
import {
  fetchTickets,
  updateTicketStatus,
  deleteTicket,
  createTicket
} from '../services/ticketService';
import {
  getAllUsers,
  updateUserRole,
  deleteUserProfile
} from '../services/authService';

export const AdminDashboard = ({ profile, onLogout }) => {
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'users'
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const [ticketsData, usersData] = await Promise.all([
        fetchTickets(null, true),
        getAllUsers().catch(() => [])
      ]);
      setTickets(ticketsData || []);
      setUsers(usersData || []);
    } catch (err) {
      console.error('Error cargando datos de administración:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Counts for the 3 Header Dashboard KPI Cards
  const pendingCount = tickets.filter((t) => t.status === 'Pendiente').length;
  const inProgressCount = tickets.filter((t) => t.status === 'En proceso').length;
  const completedCount = tickets.filter((t) => t.status === 'Completado').length;

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      const updated = await updateTicketStatus(ticketId, newStatus);
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, ...updated } : t))
      );
    } catch (err) {
      alert('Error al actualizar estado: ' + err.message);
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (window.confirm('¿Estás seguro de eliminar este ticket?')) {
      try {
        await deleteTicket(ticketId);
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      } catch (err) {
        alert('Error al eliminar ticket: ' + err.message);
      }
    }
  };

  const handleCreateTicket = async ({ subject, description }) => {
    const res = await createTicket({
      userId: profile.id,
      userName: profile.name,
      subject,
      description
    });
    setTickets((prev) => [res.data, ...prev]);
  };

  const handleUpdateRole = async (userId, newRole) => {
    await updateUserRole(userId, newRole);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  };

  const handleDeleteUser = async (userId) => {
    await deleteUserProfile(userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus = filterStatus === 'Todos' || ticket.status === filterStatus;
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar profile={profile} onLogout={onLogout} />
      <OfflineBadge onSyncComplete={loadAdminData} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider border border-amber-300">
                Panel Administrador
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              Gestión General de Tickets y Usuarios
            </h1>
            <p className="text-sm text-slate-500">
              Control total de soporte técnico, asignación de estados y administración de roles.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={loadAdminData}
              className="p-2.5 rounded-xl text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-sm"
              title="Actualizar datos"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsTicketModalOpen(true)}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Ticket</span>
            </button>
          </div>
        </div>

        {/* 3 KPI HEADER DASHBOARD RECUADROS (Pendientes, En proceso/Sin resolver, Completados/Resueltos) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* Card 1: Tickets Pendientes */}
          <div className="bg-white rounded-2xl p-5 border border-amber-200 shadow-sm relative overflow-hidden flex items-center justify-between">
            <div className="z-10">
              <span className="block text-xs font-bold uppercase tracking-wider text-amber-700">
                Tickets Pendientes
              </span>
              <span className="text-3xl font-black text-slate-900 mt-1 block">
                {pendingCount}
              </span>
              <span className="text-[11px] text-amber-600 font-medium">
                Esperando primera atención
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Clock className="w-7 h-7" />
            </div>
          </div>

          {/* Card 2: Tickets En Proceso / Sin Resolver */}
          <div className="bg-white rounded-2xl p-5 border border-blue-200 shadow-sm relative overflow-hidden flex items-center justify-between">
            <div className="z-10">
              <span className="block text-xs font-bold uppercase tracking-wider text-blue-700">
                Tickets En Proceso
              </span>
              <span className="text-3xl font-black text-slate-900 mt-1 block">
                {inProgressCount}
              </span>
              <span className="text-[11px] text-blue-600 font-medium">
                En revisión por soporte técnico
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
              <Hourglass className="w-7 h-7" />
            </div>
          </div>

          {/* Card 3: Tickets Resueltos / Completados */}
          <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-sm relative overflow-hidden flex items-center justify-between">
            <div className="z-10">
              <span className="block text-xs font-bold uppercase tracking-wider text-emerald-700">
                Tickets Resueltos
              </span>
              <span className="text-3xl font-black text-slate-900 mt-1 block">
                {completedCount}
              </span>
              <span className="text-[11px] text-emerald-600 font-medium">
                Finalizados y archivados
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          </div>
        </div>

        {/* Tab Navigation (Tickets vs Users) */}
        <div className="flex items-center justify-between border-b border-slate-200 mb-6">
          <div className="flex space-x-6">
            <button
              onClick={() => setActiveTab('tickets')}
              className={`pb-3 text-sm font-bold transition-all relative ${
                activeTab === 'tickets'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Ticket className="w-4 h-4" />
                <span>Gestión de Tickets ({tickets.length})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`pb-3 text-sm font-bold transition-all relative ${
                activeTab === 'users'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Gestión de Usuarios ({users.length})</span>
              </div>
            </button>
          </div>
        </div>

        {/* TAB 1: TICKETS MANAGEMENT */}
        {activeTab === 'tickets' && (
          <div>
            {/* Filters bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 md:pb-0">
                {['Todos', 'Pendiente', 'En proceso', 'Completado'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      filterStatus === status
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Buscar por usuario, asunto..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center">
                <RefreshCw className="w-8 h-8 mx-auto text-indigo-500 animate-spin mb-3" />
                <p className="text-sm font-semibold text-slate-600">Cargando tickets...</p>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center my-8">
                <Ticket className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <h3 className="text-base font-bold text-slate-800">No hay tickets registrados</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  No existen incidencias que coincidan con los filtros aplicados.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    isAdmin={true}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTicket}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: USERS MANAGEMENT */}
        {activeTab === 'users' && (
          <div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Lista de Usuarios Registrados
              </span>

              <div className="relative w-full max-w-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Buscar usuario por nombre o correo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Usuario</th>
                      <th className="px-6 py-4">Correo Electrónico</th>
                      <th className="px-6 py-4">Rol</th>
                      <th className="px-6 py-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((userItem) => (
                      <tr key={userItem.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900 flex items-center space-x-2">
                          <div className={`p-1.5 rounded-full ${userItem.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                            {userItem.role === 'admin' ? <Shield className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                          </div>
                          <span>{userItem.name}</span>
                        </td>
                        <td className="px-6 py-4">{userItem.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            userItem.role === 'admin'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-slate-100 text-slate-700 border border-slate-300'
                          }`}>
                            {userItem.role === 'admin' ? 'ADMIN' : 'USUARIO'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedUser(userItem);
                              setIsUserModalOpen(true);
                            }}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar Rol</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        user={selectedUser}
        onUpdateRole={handleUpdateRole}
        onDeleteUser={handleDeleteUser}
      />

      <NewTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        onSubmit={handleCreateTicket}
        userName={profile?.name}
      />
    </div>
  );
};

export default AdminDashboard;
