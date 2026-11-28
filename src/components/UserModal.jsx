import React, { useState } from 'react';
import { X, Shield, User, Save, Trash2 } from 'lucide-react';

export const UserModal = ({ isOpen, onClose, user, onUpdateRole, onDeleteUser }) => {
  const [role, setRole] = useState(user?.role || 'user');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !user) return null;

  const handleSave = async () => {
    try {
      setLoading(true);
      await onUpdateRole(user.id, role);
      onClose();
    } catch (err) {
      alert('Error al actualizar rol: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`¿Estás seguro de eliminar al usuario ${user.name}?`)) {
      try {
        setLoading(true);
        await onDeleteUser(user.id);
        onClose();
      } catch (err) {
        alert('Error al eliminar usuario: ' + err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Editar Usuario</h2>
            <p className="text-xs text-slate-500">Gestión de perfil y asignación de rol</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500 font-medium">Nombre Completo:</div>
            <div className="text-sm font-bold text-slate-800">{user.name}</div>

            <div className="text-xs text-slate-500 font-medium mt-2">Correo Electrónico:</div>
            <div className="text-sm font-medium text-slate-700">{user.email}</div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Rol en el Sistema
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              <option value="user">Usuario Normal</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar Usuario</span>
            </button>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserModal;
