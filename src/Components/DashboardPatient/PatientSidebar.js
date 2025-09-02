// ✅ PatientSidebar.js (corrigé et harmonisé avec PatientHeader)
import React, { useState } from 'react';
import {
  Home,
  Calendar,
  Folder,
  LogOut,
  Menu,
  X,
  Inbox,
  FileText,
  User,
  Send
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMessages } from '../../contexts/MessageContext'; // Importer le hook du contexte

export default function PatientSidebar() {
  const { unreadCount } = useMessages(); // Doit être AVANT menuItems
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { label: 'Accueil', to: '/dashboard-patient/', icon: Home },
    { label: 'Mes rendez-vous', to: '/dashboard-patient/rendezvous', icon: Calendar },
    { label: 'Dossier médical', to: '/dashboard-patient/dossier-medical', icon: Folder },
    { 
      label: 'Boîte de réception', 
      to: '/dashboard-patient/inbox', 
      icon: Inbox,
      badge: unreadCount > 0 ? unreadCount : null // Badge rouge si non lus
    },
    { label: 'Messages envoyés', to: '/dashboard-patient/sent', icon: Send },
    { label: 'Documents', to: '/dashboard-patient/documents', icon: FileText },
    { label: 'Profil', to: '/dashboard-patient/profil', icon: User },
  ];

  const handleLogout = () => {
    // Suppression du token et redirection vers la page de login
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleItemClick = (to) => {
    navigate(to);
    setOpen(false);
  };

  return (
    <>
      {/* Mobile trigger */}
      <button
        className="fixed top-4 left-4 z-40 md:hidden bg-white/90 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-blue-100 hover:bg-white"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5 text-blue-600" />
      </button>

      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`z-30 h-full w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-2xl rounded-tr-3xl flex flex-col transition-transform duration-300
          ${open ? 'fixed top-0 left-0 z-30 translate-x-0' : 'fixed -translate-x-full top-0 left-0 z-30'}
          md:static md:translate-x-0 md:shadow-lg`}
      >
        {/* Close button mobile */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 md:hidden bg-gradient-to-r from-blue-50 to-indigo-50">
          <span className="font-bold text-blue-700 text-lg">Menu</span>
          <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-white/60">
            <X className="h-5 w-5 text-blue-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-2">
          {menuItems.map(({ label, to, icon: Icon, badge }) => (
            <button
              key={to}
              onClick={() => handleItemClick(to)}
              className={`group w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left
                ${location.pathname === to
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 text-white shadow-lg scale-[1.02]'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 hover:text-gray-900 dark:hover:bg-gray-800'}
              `}
            >
              <Icon className="h-5 w-5 transition-transform group-hover:scale-110" />
              <span>{label}</span>
              {badge && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>



        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 hidden md:block">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">CP</span>
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-100">CabinetPro</span>
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-400">
              &copy; {new Date().getFullYear()} Tous droits réservés
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
