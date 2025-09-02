import React, { useState, useEffect } from "react";
import Sidebar from "../Components/DashboardSec/Sidebar";
import Header from "../Components/DashboardSec/Header";
import AppointmentManager from "../Components/DashboardSec/AppointmentManager";
import Patients from "./Patients";
import Medecins from "../Components/DashboardSec/Medecins"; // Assurez-vous que ce composant existe
import Messagerie from "../Components/DashboardSec/Messagerie";
import ProfileSecretary from "../Components/DashboardSec/ProfileSecretary";
import { FiCalendar, FiUsers, FiUser, FiMessageSquare } from "react-icons/fi";


export default function DashboardSecretary() {
  const [selected, setSelected] = useState("overview");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    unreadMessages: 0
  });
  
  const contentMap = {
    overview: (
      <div style={{ 
        width: '100%',
        maxWidth: '1200px',
        padding: '32px',
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        textAlign: 'left'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '24px',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
          paddingBottom: '20px'
        }}>
          <div style={{ 
            width: '60px', 
            height: '60px', 
            borderRadius: '50%', 
            backgroundColor: '#3b82f6', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginRight: '20px',
            color: 'white',
            fontSize: '24px',
            fontWeight: 'bold'
          }}>
            {user && (user.firstName || user.nom) ? (user.firstName || user.nom).charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '600', color: '#1e293b', margin: '0 0 8px 0' }}>
              Bienvenue, {user && (user.firstName || user.nom) ? (user.firstName || user.nom) : 'Utilisateur'} !
            </h1>
            <p style={{ fontSize: '16px', color: '#64748b', margin: 0 }}>
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '24px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <div style={{ 
            flex: '1 1 200px', 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '20px',
            border: '1px solid rgba(59, 130, 246, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Rendez-vous aujourd'hui</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#0369a1' }}>{stats.todayAppointments}</div>
          </div>
          
          <div style={{ 
            flex: '1 1 200px', 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '20px',
            border: '1px solid rgba(34, 197, 94, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Total patients</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#166534' }}>{stats.totalPatients}</div>
          </div>
          
          <div style={{ 
            flex: '1 1 200px', 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '20px',
            border: '1px solid rgba(239, 68, 68, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Messages non lus</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#991b1b' }}>{stats.unreadMessages}</div>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          <div onClick={() => setSelected('appointments')} style={{ 
            padding: '24px', 
            backgroundColor: '#f0f9ff', 
            borderRadius: '12px', 
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid rgba(59, 130, 246, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.02)';
          }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '8px', 
                backgroundColor: 'rgba(3, 105, 161, 0.1)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '12px',
                color: '#0369a1'
              }}>
                <FiCalendar size={20} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#0369a1', margin: 0 }}>Rendez-vous</h3>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>Gérer les rendez-vous des patients</p>
            <div style={{ textAlign: 'right', color: '#0ea5e9', fontWeight: '500', fontSize: '14px' }}>Accéder →</div>
          </div>
          
          <div onClick={() => setSelected('patients')} style={{ 
            padding: '24px', 
            backgroundColor: '#f0fdf4', 
            borderRadius: '12px', 
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid rgba(34, 197, 94, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.02)';
          }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '8px', 
                backgroundColor: 'rgba(22, 101, 52, 0.1)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '12px',
                color: '#166534'
              }}>
                <FiUsers size={20} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#166534', margin: 0 }}>Patients</h3>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>Consulter et gérer les dossiers patients</p>
            <div style={{ textAlign: 'right', color: '#22c55e', fontWeight: '500', fontSize: '14px' }}>Accéder →</div>
          </div>
          
          <div onClick={() => setSelected('doctors')} style={{ 
            padding: '24px', 
            backgroundColor: '#fef2f2', 
            borderRadius: '12px', 
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid rgba(239, 68, 68, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.02)';
          }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '8px', 
                backgroundColor: 'rgba(153, 27, 27, 0.1)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '12px',
                color: '#991b1b'
              }}>
                <FiUser size={20} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#991b1b', margin: 0 }}>Médecins</h3>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>Consulter les disponibilités des médecins</p>
            <div style={{ textAlign: 'right', color: '#ef4444', fontWeight: '500', fontSize: '14px' }}>Accéder →</div>
          </div>
          
          <div onClick={() => setSelected('messaging')} style={{ 
            padding: '24px', 
            backgroundColor: '#f5f3ff', 
            borderRadius: '12px', 
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '1px solid rgba(139, 92, 246, 0.1)',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.02)';
          }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '8px', 
                backgroundColor: 'rgba(109, 40, 217, 0.1)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: '12px',
                color: '#6d28d9'
              }}>
                <FiMessageSquare size={20} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#6d28d9', margin: 0 }}>Messagerie</h3>
            </div>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>Communiquer avec les patients et médecins</p>
            <div style={{ textAlign: 'right', color: '#8b5cf6', fontWeight: '500', fontSize: '14px' }}>Accéder →</div>
          </div>
        </div>
      </div>
    ),
    appointments: <AppointmentManager />,
    patients: <Patients />,
    doctors: <Medecins />,
    messaging: <Messagerie userId={user?.id} />,
    profile: <ProfileSecretary user={user} />,
  };

  useEffect(() => {
    // Récupérer l'utilisateur depuis la base de données (API)
    fetch("http://localhost:5000/api/me", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setUser(data.user));

    // Récupérer les statistiques du dashboard
    fetch("http://localhost:5000/api/statistics/dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setStats({
          totalPatients: data.totalPatients || 0,
          todayAppointments: data.todayAppointments || 0,
          unreadMessages: data.unreadMessages || 0
        });
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération des statistiques:", error);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9" }}>
      <Sidebar selected={selected} onSelect={setSelected} user={user} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Header onLogout={handleLogout} user={user} />
        <main style={{
          flex: 1,
          padding: "36px 48px",
          background: "#f1f5f9",
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start"
        }}>
          {contentMap[selected]}
        </main>
      </div>
    </div>
  );
}