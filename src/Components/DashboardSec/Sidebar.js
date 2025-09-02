import React from "react";

const menuItems = [
  { key: "overview", label: "Accueil", icon: "🏠" },
  { key: "appointments", label: "Rendez-vous", icon: "📅" },
  { key: "patients", label: "Patients", icon: "👥" },
  { key: "doctors", label: "Médecins", icon: "🩺" },
  { key: "messaging", label: "Messagerie", icon: "✉️" },
  { key: "profile", label: "Profil", icon: "👤" },
];

export default function Sidebar({ selected, onSelect, user }) {
  return (
    <aside
      style={{
        width: 260,
        background: "linear-gradient(180deg, #1e3a8a 0%, #1e293b 100%)",
        color: "#fff",
        minHeight: "100vh",
        boxShadow: "4px 0 15px rgba(0, 0, 0, 0.1)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        position: "relative",
        zIndex: 10,
      }}
    >
      {/* User Profile Section */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px 24px 30px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        marginBottom: 20,
      }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          fontWeight: "bold",
          color: "white",
          marginBottom: 16,
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
        }}>
          {/* Affiche les initiales ou un fallback */}
          {user && (user.firstName || user.nom) && (user.lastName || user.prenom)
            ? `${user.firstName?.charAt(0) || user.nom?.charAt(0) || ''}${user.lastName?.charAt(0) || user.prenom?.charAt(0) || ''}`
            : <span style={{ fontSize: 20, opacity: 0.6 }}>?</span>
          }
        </div>
        <div style={{
          textAlign: "center",
        }}>
          <h3 style={{
            margin: 0,
            fontSize: 18,
            fontWeight: 600,
            color: "white",
          }}>
            {/* Affiche prénom + nom ou fallback */}
            {user && (user.firstName || user.nom) && (user.lastName || user.prenom)
              ? `${user.firstName || user.nom} ${user.lastName || user.prenom}`
              : "Utilisateur"
            }
          </h3>
          <p style={{
            margin: "4px 0 0",
            fontSize: 14,
            color: "rgba(255, 255, 255, 0.7)",
            fontWeight: 400,
          }}>
            {/* Affiche le rôle ou fallback */}
            {user?.role || user?.fonction || "Secrétaire"}
          </p>
        </div>
      </div>

      {/* Logo */}
      <div style={{
        fontWeight: "bold",
        fontSize: 22,
        letterSpacing: 0.5,
        marginBottom: 30,
        textAlign: "center",
        padding: "0 24px",
      }}>
        <span style={{ 
          color: "#fff", 
          fontWeight: 700 
        }}>Cabinet</span>
        <span style={{ 
          color: "#93c5fd", 
          fontWeight: 800 
        }}>Pro</span>
      </div>

      {/* Navigation */}
      <nav style={{ 
        flex: 1,
        padding: "0 12px",
      }}>
        {menuItems.map(item => (
          <button
            key={item.key}
            onClick={() => onSelect(item.key)}
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              background: selected === item.key ? "rgba(59, 130, 246, 0.2)" : "transparent",
              color: selected === item.key ? "#93c5fd" : "rgba(255, 255, 255, 0.9)",
              border: "none",
              outline: "none",
              padding: "12px 20px",
              fontSize: 15,
              fontWeight: selected === item.key ? "600" : "500",
              cursor: "pointer",
              transition: "all 0.2s ease",
              borderRadius: 8,
              margin: "4px 0",
              borderLeft: selected === item.key ? "4px solid #93c5fd" : "4px solid transparent",
              boxShadow: selected === item.key ? "0 2px 5px rgba(0, 0, 0, 0.1)" : "none",
            }}
            onMouseEnter={(e) => {
              if (selected !== item.key) {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.color = "#fff";
              }
            }}
            onMouseLeave={(e) => {
              if (selected !== item.key) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "rgba(255, 255, 255, 0.9)";
              }
            }}
          >
            <span style={{ 
              fontSize: 18, 
              marginRight: 14,
              transition: "transform 0.2s",
              transform: selected === item.key ? "scale(1.1)" : "scale(1)",
            }}>
              {item.icon}
            </span>
            {item.label}
            {selected === item.key && (
              <span style={{
                marginLeft: "auto",
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#93c5fd",
                boxShadow: "0 0 8px #93c5fd",
              }} />
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ 
        textAlign: "center", 
        fontSize: 13, 
        color: "rgba(255, 255, 255, 0.6)",
        padding: "20px 24px 0",
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
        marginTop: 20,
      }}>
        <p style={{ margin: "0 0 8px" }}>
          Version 1.0.0
        </p>
        <p style={{ margin: 0 }}>
          &copy; {new Date().getFullYear()} CabinetPro, tous droits réservés.
        </p>
      </div>
    </aside>
  );
}