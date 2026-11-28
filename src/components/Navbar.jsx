import React, { useState, useEffect } from 'react';
import { Ticket, Shield, User, LogOut, Download, LayoutDashboard, TicketCheck } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const Navbar = ({ profile, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBtn(false);
    }
    setDeferredPrompt(null);
  };

  const isAdmin = profile?.role === 'admin';
  const isAdminPath = location.pathname === '/admin';

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}>
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-inner">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-100">HelpDesk</span>
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                PWA
              </span>
            </div>
          </div>

          {/* User Info & Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Install PWA Button */}
            {showInstallBtn && (
              <button
                onClick={handleInstallClick}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-sm"
                title="Instalar como App en tu dispositivo"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Instalar PWA</span>
              </button>
            )}

            {/* Role Navigation Toggle for Admins */}
            {isAdmin && (
              <button
                onClick={() => navigate(isAdminPath ? '/dashboard' : '/admin')}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                {isAdminPath ? (
                  <>
                    <TicketCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Vista Mis Tickets</span>
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Panel Admin</span>
                  </>
                )}
              </button>
            )}

            {/* Profile Info */}
            <div className="hidden md:flex items-center space-x-2 border-l border-slate-800 pl-4">
              <div className="flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-200 leading-tight">
                  {profile?.name || 'Usuario'}
                </span>
                <span className="text-xs text-slate-400 leading-tight">
                  {profile?.email}
                </span>
              </div>
              <div className={`p-1.5 rounded-full ${isAdmin ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-300'}`}>
                {isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
