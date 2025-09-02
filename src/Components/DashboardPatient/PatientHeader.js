import React, { useState, useEffect, useRef } from 'react';
import { Bell, LogOut, Check, X, MoonStar } from 'lucide-react';
import { useTheme } from "../ThemeProvider";
import { useNavigate } from 'react-router-dom';

const PatientHeader = () => {
  const navigate = useNavigate(); // ✅ utilisé une seule fois ici
  const { theme, setTheme } = useTheme();
  const darkMode = theme === 'dark';
  const toggleTheme = setTheme;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }
        const response = await fetch('http://localhost:5000/api/me', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Votre rendez-vous a été confirmé pour demain à 14h30', date: '2023-07-15', read: false, type: 'appointment' },
    { id: 2, message: 'Nouveau document ajouté à votre dossier médical', date: '2023-07-14', read: true, type: 'document' },
    { id: 3, message: 'Message du Dr. Martin concernant vos résultats', date: '2023-07-13', read: false, type: 'message' },
    { id: 4, message: 'Rappel : Prendre vos médicaments', date: '2023-07-12', read: true, type: 'reminder' },
  ]);

  const notificationRef = useRef(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifications = () => {
    setNotificationsOpen(!notificationsOpen);
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'appointment': return '📅';
      case 'document': return '📄';
      case 'message': return '💬';
      case 'reminder': return '⏰';
      default: return '📢';
    }
  };

  const getInitials = (prenom, nom) => {
    return `${prenom?.charAt(0) || ''}${nom?.charAt(0) || ''}`.toUpperCase();
  };

  return (
    <header className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 shadow-lg border-b border-blue-100 dark:border-gray-800 sticky top-0 z-50 backdrop-blur-sm">
      <div className="px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo + Nom */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-900 dark:to-blue-800 shadow-md flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2.5" fill="none"/>
                  <rect x="13" y="8" width="6" height="16" rx="2" fill="currentColor"/>
                  <rect x="8" y="13" width="16" height="6" rx="2" fill="currentColor"/>
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-300 dark:to-indigo-400 bg-clip-text text-transparent">
                CabinetPro
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-300 font-medium">Espace Patient</p>
            </div>
          </div>

          {/* Notifications, profil, déconnexion */}
          <div className="flex items-center gap-4">
            {/* Dark mode */}
            <button onClick={toggleTheme} className="p-3 rounded-xl hover:bg-white/60 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 group" title={darkMode ? 'Mode clair' : 'Mode sombre'}>
              <MoonStar className={`h-5 w-5 ${darkMode ? 'text-yellow-400' : 'text-gray-600'} group-hover:text-blue-600 transition-colors`} />
            </button>

            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button onClick={toggleNotifications} className="relative p-3 rounded-xl hover:bg-white/60 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 group">
                <Bell className="h-5 w-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
                {unreadCount > 0 && (
                  <>
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-white">{unreadCount}</span>
                    </div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full animate-ping opacity-75"></div>
                  </>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-20 overflow-hidden">
                  <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs text-blue-600 hover:text-blue-800 font-medium px-3 py-1 rounded-full hover:bg-blue-100 transition-colors">
                        Tout marquer comme lu
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div key={notification.id} className={`px-6 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors group ${!notification.read ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : ''}`}>
                          <div className="flex items-start gap-3">
                            <span className="text-xl flex-shrink-0 mt-0.5">{getNotificationIcon(notification.type)}</span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm text-gray-800 leading-relaxed ${!notification.read ? 'font-medium' : ''}`}>
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">{notification.date}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!notification.read && (
                                <button onClick={() => markAsRead(notification.id)} className="p-1 text-gray-400 hover:text-green-600 transition-colors" title="Marquer comme lu">
                                  <Check className="h-3 w-3" />
                                </button>
                              )}
                              <button onClick={() => deleteNotification(notification.id)} className="p-1 text-gray-400 hover:text-red-600 transition-colors" title="Supprimer">
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-6 py-8 text-center text-gray-500">
                        <Bell className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">Aucune notification</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profil */}
            <div className="flex items-center gap-3 bg-white/60 rounded-xl px-4 py-2 hover:bg-white/80 transition-all duration-200">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
                  {loading ? '?' : getInitials(user?.prenom, user?.nom)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800">
                  {loading ? 'Chargement...' : user ? `${user.prenom} ${user.nom}` : 'Utilisateur'}
                </p>
                <p className="text-xs text-gray-500 font-medium">Patient</p>
              </div>
            </div>

            {/* Déconnexion */}
            <button onClick={handleLogout} className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default PatientHeader;
