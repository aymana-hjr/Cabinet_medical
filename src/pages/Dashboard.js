import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MedicalSidebar } from "../Components/Dashboard/MedicalSidebar";
import { DashboardHeader } from "../Components/Dashboard/DashboardHeader";
import { StatsCards } from "../Components/Dashboard/StatsCards";
import { ChartsSection } from "../Components/Dashboard/ChartsSection";
import TablesSection from '../Components/Dashboard/TablesSection';
import Messagerie from "../Components/Dashboard/Messagerie";
import Documents from "../Components/Dashboard/Documents";

import Patients from "./Patients";
import { SidebarInset } from "../Components/ui/sidebar";

function DashboardContent({ selectedMenu }) {
  switch (selectedMenu) {
    case "Dashboard":
      return (
        <div className="p-10 rounded-3xl shadow-2xl border border-blue-200/30 bg-blue-900 max-w-lg mt-8">
          <div className="flex items-center gap-4 mb-4">
            <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5s-3 1.343-3 3 1.343 3 3 3zm0 2c-2.67 0-8 1.337-8 4v2h16v-2c0-2.663-5.33-4-8-4z"/>
            </svg>
            <h1 className="text-4xl font-extrabold text-blue-200 drop-shadow-lg">Bonjour Monsieur</h1>
          </div>
          <p className="text-lg text-blue-100/90 dark:text-blue-100/80 font-medium">Bienvenue sur votre tableau de bord.</p>
        </div>
      );
    case "Patients":
      return <Patients />;
    case "Rendez-vous":
      return <TablesSection />;
    case "Documents":
      return <Documents />;
    case "Statistiques":
      return <ChartsSection />;
    case "Messagerie":
      return <Messagerie />;

    // Ajoute d'autres cas selon tes besoins
    default:
      return null;
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState("Dashboard");

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (!token || !user) {
      navigate('/login');
      return;
    }
  }, [navigate]);

  const handleNavigation = (path) => {
    // Pour l'instant, on reste dans le dashboard
    // Vous pouvez implémenter la navigation vers d'autres pages ici
    console.log('Navigation vers:', path);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <MedicalSidebar 
        selectedMenu={selectedMenu} 
        setSelectedMenu={setSelectedMenu} 
        onNavigate={handleNavigation}
      />
      <div className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300 overflow-hidden">
        <DashboardHeader />
        <main className="p-6 space-y-6 h-full overflow-y-auto">
          <DashboardContent selectedMenu={selectedMenu} />
        </main>
      </div>
    </div>
  );
}