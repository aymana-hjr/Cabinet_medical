import React, { useState, useEffect } from "react";
import { 
  FiLogOut, 
  FiBell, 
  FiSettings, 
  FiHelpCircle, 
  FiSearch,
  FiCalendar,
  FiMessageSquare,
  FiMenu,
  FiX,
  FiSave,
  FiUser
} from "react-icons/fi";
import { MdNotificationsNone } from "react-icons/md";

// Styles constants
const styles = {
  header: {
    height: 72,
    background: "rgba(255, 255, 255, 0.97)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(0, 0, 0, 0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 2px 15px rgba(0, 0, 0, 0.03)",
  },
  buttonBase: {
    background: "transparent",
    border: "none",
    borderRadius: 8,
    width: 40,
    height: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    color: "#64748b",
  },
  searchInput: {
    width: "100%",
    padding: "10px 20px 10px 40px",
    borderRadius: 8,
    border: "1px solid rgba(0, 0, 0, 0.08)",
    background: "rgba(0, 0, 0, 0.02)",
    fontSize: 14,
    outline: "none",
    transition: "all 0.2s",
  },
  buttonShortcut: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "transparent",
    border: "none",
    color: "#64748b",
    borderRadius: 8,
    padding: "8px 12px",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: "50%",
    background: "#ef4444",
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #fff",
  },
  dropdown: {
    position: "absolute",
    right: 0,
    top: 50,
    width: 320,
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
    border: "1px solid rgba(0, 0, 0, 0.05)",
    zIndex: 100,
    padding: "8px 0",
  },
  dropdownHeader: {
    padding: "12px 16px",
    borderBottom: "1px solid rgba(0, 0, 0, 0.05)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownTitle: { 
    margin: 0, 
    fontSize: 16, 
    fontWeight: 600 
  },
  dropdownLink: {
    background: "transparent",
    border: "none",
    color: "#3b82f6",
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 500,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontWeight: 600,
    fontSize: 14,
    boxShadow: "0 2px 6px rgba(59, 130, 246, 0.3)",
  }
};

const DropdownItem = ({ icon: Icon, label, onClick, danger = false }) => {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "10px 16px",
        background: "transparent",
        border: "none",
        color: danger ? "#ef4444" : "#334155",
        fontSize: 14,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 8,
        transition: "all 0.2s",
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 0, 0, 0.03)"}
      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
      aria-label={label}
    >
      <Icon size={16} />
      {label}
    </button>
  );
};

export default function Header({ onLogout, user, toggleSidebar }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileData, setProfileData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  
  // Initialiser les données du formulaire avec les données de l'utilisateur
  useEffect(() => {
    if (user) {
      setProfileData({
        nom: user.nom || user.firstName || "",
        prenom: user.prenom || user.lastName || "",
        email: user.email || "",
        telephone: user.telephone || ""
      });
    }
  }, [user]);

  const notifications = [
    { id: 1, title: "Nouveau rendez-vous", message: "Dr. Dupont à 14:30", time: "10 min", read: false },
    { id: 2, title: "Message reçu", message: "De Mme. Martin", time: "1h", read: true },
    { id: 3, title: "Rappel", message: "Vaccination annuelle", time: "2j", read: true },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleHover = (el, color) => {
    el.style.background = color;
  };

  const resetHover = (el) => {
    el.style.background = "transparent";
  };
  
  const handleProfileClick = () => {
    setShowProfileForm(true);
    setProfileMenuOpen(false);
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/api/secretaire/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      
      if (response.ok) {
        setUpdateSuccess(true);
        setTimeout(() => {
          setUpdateSuccess(false);
          setShowProfileForm(false);
        }, 2000);
      } else {
        console.error('Erreur lors de la mise à jour du profil');
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header style={styles.header} role="banner">
      {showProfileForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 20,
            padding: 40,
            width: '90%',
            maxWidth: 600,
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            position: 'relative',
            maxHeight: '90vh',
            overflowY: 'auto',
            margin: '0 auto' // Ajout de cette propriété pour centrer horizontalement
          }}>
            <button 
              onClick={() => setShowProfileForm(false)}
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#64748b',
                borderRadius: '50%',
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                zIndex: 10
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.08)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              aria-label="Fermer"
            >
              <FiX size={22} />
            </button>
            
            <h2 style={{ marginTop: 0, marginBottom: 32, color: '#1e293b', fontSize: 24, fontWeight: 600 }}>
              <FiUser style={{ marginRight: 14, verticalAlign: 'middle', color: '#3b82f6', fontSize: 26 }} />
              Modifier mon profil
            </h2>
            
            {updateSuccess && (
              <div style={{
                padding: '14px 20px',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderRadius: 12,
                marginBottom: 28,
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: '1px solid rgba(34, 197, 94, 0.3)'
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <span style={{ fontWeight: 600 }}>Profil mis à jour avec succès</span>
              </div>
            )}
            

          </div>
        </div>
      )}
      
      {/* MENU & SHORTCUTS */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <button
          title="Menu"
          aria-label="Toggle sidebar"
          onClick={toggleSidebar}
          style={styles.buttonBase}
          onMouseEnter={(e) => handleHover(e.currentTarget, "rgba(0, 0, 0, 0.03)")}
          onMouseLeave={(e) => resetHover(e.currentTarget)}
        >
          <FiMenu size={20} />
        </button>
      </div>

      {/* SHORTCUTS */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "0 24px" }}>
        {[
          { icon: FiCalendar, label: "Agenda" },
          { icon: FiMessageSquare, label: "Messages" },
        ].map(({ icon: Icon, label }) => (
          <button
            key={label}
            title={label}
            style={styles.buttonShortcut}
            onMouseEnter={(e) => handleHover(e.currentTarget, "rgba(0, 0, 0, 0.03)")}
            onMouseLeave={(e) => resetHover(e.currentTarget)}
            aria-label={label}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* NOTIFICATIONS & PROFILE */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* NOTIFICATIONS */}
        <div style={{ position: "relative" }}>
          <button
            title="Notifications"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            style={{ ...styles.buttonBase, position: "relative" }}
            onMouseEnter={(e) => handleHover(e.currentTarget, "rgba(0, 0, 0, 0.03)")}
            onMouseLeave={(e) => resetHover(e.currentTarget)}
            aria-haspopup="true"
            aria-expanded={notificationsOpen}
            aria-label={`Notifications (${unreadCount} non lues)`}
          >
            <MdNotificationsNone size={20} />
            {unreadCount > 0 && (
              <span style={styles.notificationBadge} aria-hidden="true">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div style={styles.dropdown} role="menu">
              <div style={styles.dropdownHeader}>
                <h3 style={styles.dropdownTitle}>Notifications</h3>
                <button style={styles.dropdownLink} aria-label="Marquer toutes comme lues">
                  Tout marquer comme lu
                </button>
              </div>
              <div style={{ maxHeight: 400, overflowY: "auto" }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: "12px 16px",
                      borderBottom: "1px solid rgba(0, 0, 0, 0.03)",
                      background: !n.read ? "rgba(59, 130, 246, 0.05)" : "transparent",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0, 0, 0, 0.02)"}
                    onMouseLeave={(e) =>
                      e.currentTarget.style.background = !n.read ? "rgba(59, 130, 246, 0.05)" : "transparent"
                    }
                    role="menuitem"
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <strong style={{ fontSize: 14, color: !n.read ? "#1e3a8a" : "#64748b" }}>{n.title}</strong>
                      <span style={{ fontSize: 12, color: "#94a3b8" }}>{n.time}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>{n.message}</p>
                  </div>
                ))}
              </div>
              <div style={{ padding: "12px 16px", textAlign: "center" }}>
                <button style={styles.dropdownLink} aria-label="Voir toutes les notifications">
                  Voir toutes les notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PROFILE */}
        <div style={{ position: "relative" }}>
          <button
            title="Profil"
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "transparent",
              border: "none",
              borderRadius: 8,
              padding: "4px 8px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => handleHover(e.currentTarget, "rgba(0, 0, 0, 0.03)")}
            onMouseLeave={(e) => resetHover(e.currentTarget)}
            aria-haspopup="true"
            aria-expanded={profileMenuOpen}
            aria-label="Menu profil"
          >
            {console.log('USER HEADER:', user)}
            <div style={styles.avatar}>
              {(user?.firstName || user?.nom) && (user?.lastName || user?.prenom)
                ? `${(user.firstName || user.nom)?.charAt(0) || ''}${(user.lastName || user?.prenom)?.charAt(0) || ''}`
                : <span style={{ fontSize: 18, opacity: 0.6 }}>?</span>
              }
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>
                {user && (user.firstName || user.nom) && (user.lastName || user.prenom)
                  ? `${user.firstName || user.nom} ${user.lastName || user.prenom}`
                  : (user ? "Utilisateur inconnu" : "Chargement...")
                }
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                {user?.role || user?.fonction || "Utilisateur"}
              </div>
            </div>
          </button>

          {profileMenuOpen && (
            <div style={styles.dropdown} role="menu">
              <div style={styles.dropdownHeader}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {user && (user.firstName || user.nom) && (user.lastName || user.prenom)
                    ? `${user.firstName || user.nom} ${user.lastName || user.prenom}`
                    : "Utilisateur"
                  }
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  {user?.email || "email@example.com"}
                </div>
              </div>

              <div>
                <DropdownItem icon={FiSettings} label="Profil" onClick={handleProfileClick} />
              </div>

              <div style={{ borderTop: "1px solid rgba(0, 0, 0, 0.05)" }}>
                <DropdownItem 
                  icon={FiLogOut} 
                  label="Déconnexion" 
                  onClick={onLogout} 
                  danger 
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}