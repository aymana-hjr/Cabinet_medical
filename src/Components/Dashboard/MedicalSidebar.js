import {
  Calendar,
  Users,
  
  BarChart3,
  
  Home,
  FileText,
  
  Inbox,
  UserCheck,
  
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "../ui/sidebar";
import { Badge } from "../ui/badge";
import { useState, useEffect, useCallback } from "react";

export function MedicalSidebar({ selectedMenu, setSelectedMenu, onNavigate }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState({
    patients: 0,
    appointments: 0,
    unreadMessages: 0,
    documents: 0,
    medications: 0
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/api/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          console.error("Erreur lors de la récupération des données utilisateur");
        }
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchStatistics = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/statistics");
        if (response.ok) {
          const data = await response.json();
          setStatistics(data);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des statistiques:", error);
      }
    };

    fetchUserData();
    fetchStatistics();

    // Rafraîchir les statistiques toutes les 30 secondes
    const interval = setInterval(fetchStatistics, 30000);
    return () => clearInterval(interval);
  }, []);

  const getRoleTitle = useCallback((acteur) => {
    switch (acteur) {
      case "medecin":
        return "Médecin";
      case "admin":
        return "Administrateur";
      case "secretaire":
        return "Secrétaire";
      case "infirmier":
        return "Infirmier(e)";
      case "patient":
        return "Patient";
      default:
        return "Utilisateur";
    }
  }, []);

  const menuItems = [
    { title: "Dashboard", icon: Home, link: "/dashboard" },
    { title: "Patients", icon: Users, badge: statistics.patients.toString(), link: "/patients" },
    { title: "Rendez-vous", icon: Calendar, badge: statistics.appointments.toString(), link: "/appointments" },
    { title: "Messagerie", icon: Inbox, badge: statistics.unreadMessages.toString(), link: "/consultations" },
    { title: "Documents", icon: FileText, badge: statistics.documents.toString(), link: "/billing" },
    { title: "Statistiques", icon: BarChart3, link: "/statistics" },
  ];

  return (
    <Sidebar
      className="
        border-r border-blue-200/60 dark:border-slate-700 
        bg-gradient-to-br from-blue-50/60 via-blue-100/80 to-blue-200/40
        dark:from-slate-900 dark:via-slate-800 dark:to-slate-900
        shadow-2xl
        backdrop-blur-md
        h-screen
        flex flex-col
        transition-all duration-500
        w-full
        max-w-xs
      "
    >
      {/* Header */}
      <SidebarHeader className="border-b border-blue-100 dark:border-slate-700 p-5 flex items-center gap-4 bg-white/80 dark:bg-slate-900/70 shadow-md rounded-b-3xl">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-briefcase-medical-icon lucide-briefcase-medical"><path d="M12 11v4"/><path d="M14 13h-4"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M18 6v14"/><path d="M6 6v14"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>
        </div>
        <div>
          <h2 className="font-extrabold text-2xl text-blue-800 dark:text-blue-200 tracking-tight">CabinetPro</h2>
          
        </div>
      </SidebarHeader>
      
      {/* Main Content */}
      <SidebarContent className="px-3 py-6 flex-1 overflow-y-auto">
        <SidebarGroup className="mb-7">
          <SidebarGroupLabel className="text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider mb-4 pl-2 select-none">
            Navigation Principale
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={selectedMenu === item.title}
                    className={`
                      group relative transition-all duration-300
                      ${selectedMenu === item.title
                        ? "bg-gradient-to-r from-blue-100/90 to-blue-300/70 dark:from-blue-800/80 dark:to-blue-600/60 ring-2 ring-blue-400 dark:ring-blue-700"
                        : "hover:bg-blue-50/60 dark:hover:bg-blue-950/40"}
                      hover:scale-[1.03] active:scale-[0.98] rounded-xl
                      shadow-sm
                    `}
                  >
                    <button
                      className={`
                        flex items-center gap-3 w-full text-left bg-transparent border-none outline-none p-3
                        ${selectedMenu === item.title
                          ? "text-blue-700 dark:text-blue-200 font-semibold"
                          : "text-slate-700 dark:text-slate-300 font-medium"}
                      `}
                      onClick={() => {
                        setSelectedMenu(item.title);
                        if (onNavigate && item.link) {
                          onNavigate(item.link);
                        }
                      }}
                      type="button"
                    >
                      <item.icon
                        className={`w-5 h-5 transition-colors
                          ${selectedMenu === item.title
                            ? "text-blue-600 dark:text-blue-300 drop-shadow"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-blue-400"}
                        `}
                      />
                      <span className="truncate flex-1">{item.title}</span>
                      {item.badge && item.badge !== "0" && (
                        <Badge
                          variant="secondary"
                          className="ml-auto bg-gradient-to-r from-blue-500 to-blue-600 text-white dark:from-blue-600 dark:to-blue-700 animate-pulse text-xs px-2 py-1 rounded-full shadow-lg min-w-[24px] flex items-center justify-center font-bold"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      {/* Footer */}
      <SidebarFooter className="border-t border-blue-100 dark:border-slate-700 p-5 bg-white/80 dark:bg-slate-900/70 rounded-t-3xl shadow-inner">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-green-100/80 to-blue-100/70 dark:from-blue-900/60 dark:to-green-800/40 backdrop-blur-md transition-all duration-200 hover:from-green-200/90 hover:to-blue-200/60 dark:hover:from-blue-800/80 dark:hover:to-green-900/60 cursor-pointer shadow-lg">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-md">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            {loading ? (
              <>
                <p className="text-base font-bold text-slate-800 dark:text-slate-200 truncate">Chargement...</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Veuillez patienter</p>
              </>
            ) : user ? (
              <>
                <p className="text-base font-extrabold text-slate-800 dark:text-slate-200 truncate">
                  {user.prenom} {user.nom}
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-300">
                  {getRoleTitle(user.acteur)}
                </p>
              </>
            ) : (
              <>
                <p className="text-base font-bold text-slate-800 dark:text-slate-200 truncate">Utilisateur non connecté</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Veuillez vous connecter</p>
              </>
            )}
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}