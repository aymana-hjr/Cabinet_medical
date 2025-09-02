import { 
  Bell, Search, Moon, Sun, LogOut,  User, Calendar, 
  Home, ChevronRight, Clock, Users, FileText, AlertCircle, CheckCircle,
  MessageSquare,  Stethoscope, 
    MoreHorizontal, Award
} from "lucide-react";
import { Button } from "../ui/button";

import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import { SidebarTrigger } from "../ui/sidebar";
import { useTheme } from "../ThemeProvider";
import { useNavigate } from "react-router-dom";

export function DashboardHeader() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Données enrichies pour l'utilisateur
  const user = {
    name: "Dr. Aymen Hajry",
    email: "aymen.hajry@medicare.com",
    role: "Médecin Généraliste",
    speciality: "Médecine Interne",
    avatar: "AH",
    status: "Disponible",
    nextAppointment: "14:30",
    todayPatients: 12,
    pendingTasks: 5
  };

  // Date et heure actuelles
  const currentTime = new Date().toLocaleTimeString('fr-FR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  


  // Notifications enrichies avec plus de contexte
  const notifications = [
    {
      id: 1,
      type: 'patient',
      title: 'Nouveau patient',
      message: 'Marie Dubois (35 ans) - Consultation générale',
      time: '5 min',
      priority: 'high',
      icon: Users,
      color: 'green'
    },
    {
      id: 2,
      type: 'appointment',
      title: 'Rendez-vous modifié',
      message: 'Jean Martin reporté à 16h00 (urgence familiale)',
      time: '15 min',
      priority: 'medium',
      icon: Calendar,
      color: 'orange'
    },
    {
      id: 3,
      type: 'urgent',
      title: 'Résultats urgents',
      message: 'Analyses sanguines Mme Rousseau disponibles',
      time: '1h',
      priority: 'high',
      icon: AlertCircle,
      color: 'red'
    },
    {
      id: 4,
      type: 'message',
      title: 'Message sécurisé',
      message: 'Dr. Lambert - Consultation cardiologie',
      time: '2h',
      priority: 'low',
      icon: MessageSquare,
      color: 'blue'
    }
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/50 dark:border-slate-700/50 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl shadow-lg">
      <div className="flex h-18 items-center justify-between px-6 py-2">
        
        {/* === SECTION GAUCHE === */}
        <div className="flex items-center gap-6">
          
          {/* Bouton sidebar avec tooltip visuel */}
          <div className="relative group">
            <SidebarTrigger className="hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl p-2.5 transition-all duration-200 hover:scale-105 shadow-sm hover:shadow-md border border-transparent hover:border-blue-200 dark:hover:border-blue-700" />
            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Menu
            </div>
          </div>

          {/* Breadcrumb premium avec informations contextuelles */}
          <nav className="hidden lg:flex items-center">
            <div className="flex items-center bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-800 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl px-5 py-2.5 border border-slate-200 dark:border-slate-700 shadow-sm">
              <Home className="h-4 w-4 text-blue-500 mr-2" />
              <span className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer text-sm font-medium">
                Dashboard
              </span>
              <ChevronRight className="h-3 w-3 text-slate-400 mx-3" />
              <div className="flex items-center space-x-2">
                <Stethoscope className="h-4 w-4 text-blue-600" />
                <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">
                  Cabinet Médical
                </span>
              </div>
            </div>
          </nav>

          {/* Informations rapides (desktop uniquement) */}
          <div className="hidden xl:flex items-center space-x-4 ml-4">
            <div className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full border border-green-200 dark:border-green-800">
              <Clock className="h-3 w-3 text-green-600" />
              <span className="text-xs font-medium text-green-700 dark:text-green-400">
                {currentTime}
              </span>
            </div>
 
          </div>
        </div>

        
       

        {/* === SECTION DROITE === */}
        <div className="flex items-center gap-3">

          {/* Raccourcis rapides (desktop) */}
          <div className="hidden lg:flex items-center gap-2 mr-2">

            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-xs font-medium hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-all duration-200 border border-transparent hover:border-emerald-200 dark:hover:border-emerald-700"
            >
              <FileText className="h-4 w-4 mr-1.5" />
              Dossiers
            </Button>
          </div>

          {/* Bouton de recherche mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl h-10 w-10 transition-all duration-200"
          >
            <Search className="h-4 w-4" />
          </Button>

          {/* Indicateur de statut premium */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800 shadow-sm">
            <div className="relative">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-sm"></div>
              <div className="absolute inset-0 w-2.5 h-2.5 bg-green-400 rounded-full animate-ping opacity-20"></div>
            </div>
            <span className="text-xs font-semibold text-green-700 dark:text-green-400">
              {user.status}
            </span>
          </div>

          {/* Toggle thème premium */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl h-10 w-10 transition-all duration-300 hover:scale-105 border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-500" />
          </Button>

          {/* Notifications enrichies */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl h-10 w-10 transition-all duration-200 hover:scale-105"
              >
                <Bell className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                {notifications.length > 0 && (
                  <>
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold shadow-lg animate-pulse border-2 border-white dark:border-slate-900">
                      {notifications.length}
                    </Badge>
                    <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-400 rounded-full animate-ping opacity-30"></div>
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-96 shadow-2xl rounded-2xl border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl">
              
              {/* En-tête des notifications */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center space-x-2">
                  <Bell className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  <span className="font-semibold text-slate-900 dark:text-slate-100">Notifications</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs">
                    {notifications.filter(n => n.priority === 'high').length} urgentes
                  </Badge>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded">
                    <MoreHorizontal className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              {/* Liste des notifications */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => {
                  const IconComponent = notification.icon;
                  const priorityColors = {
                    high: 'bg-red-500',
                    medium: 'bg-orange-500',
                    low: 'bg-blue-500'
                  };
                  
                  return (
                    <DropdownMenuItem key={notification.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200 cursor-pointer border-l-3 border-transparent hover:border-blue-500">
                      <div className="flex items-start gap-3 w-full">
                        <div className={`p-2 rounded-full ${notification.color === 'green' ? 'bg-green-100 dark:bg-green-900/30' : 
                                       notification.color === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30' :
                                       notification.color === 'red' ? 'bg-red-100 dark:bg-red-900/30' :
                                       'bg-blue-100 dark:bg-blue-900/30'} flex-shrink-0`}>
                          <IconComponent className={`h-4 w-4 ${
                            notification.color === 'green' ? 'text-green-600 dark:text-green-400' :
                            notification.color === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                            notification.color === 'red' ? 'text-red-600 dark:text-red-400' :
                            'text-blue-600 dark:text-blue-400'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-medium text-slate-900 dark:text-slate-100 text-sm">
                              {notification.title}
                            </p>
                            <div className="flex items-center space-x-1">
                              <div className={`w-2 h-2 rounded-full ${priorityColors[notification.priority]}`}></div>
                              <span className="text-xs text-slate-400 dark:text-slate-500">{notification.time}</span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                            {notification.message}
                          </p>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  );
                })}
              </div>

              {/* Actions des notifications */}
              <div className="border-t border-slate-100 dark:border-slate-700 p-3 bg-slate-50/50 dark:bg-slate-800/50">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="text-xs text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Marquer comme lues
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                    Voir tout
                  </Button>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Menu utilisateur premium */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-11 w-11 rounded-full hover:scale-105 transition-all duration-200 border-2 border-transparent hover:border-blue-200 dark:hover:border-blue-700 shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-center w-full h-full rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 dark:from-blue-600 dark:via-blue-700 dark:to-indigo-700 text-white font-bold text-sm shadow-lg">
                  {user.avatar}
                </div>
                <div className="absolute -bottom-0 -right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full shadow-sm"></div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 shadow-2xl rounded-2xl border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl">
              
              {/* Profil utilisateur */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white font-bold shadow-lg">
                      {user.avatar}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium truncate">{user.role}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.speciality}</p>
                  </div>
                  <Award className="h-5 w-5 text-amber-500" />
                </div>
                
                {/* Statistiques rapides */}

              </div>

              {/* Menu items */}
              <div className="p-2">
                <DropdownMenuItem className="rounded-xl px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200 group">
                  <User className="mr-3 h-4 w-4 text-slate-500 group-hover:text-blue-500 transition-colors" />
                  <div>
                    <span className="font-medium">Mon profil</span>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Informations personnelles</p>
                  </div>
                </DropdownMenuItem>







                <div className="my-2 border-t border-slate-100 dark:border-slate-700"></div>

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="rounded-xl px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 dark:hover:text-red-400 transition-all duration-200 font-medium group"
                >
                  <LogOut className="mr-3 h-4 w-4 group-hover:scale-110 transition-transform" />
                  <span>Déconnexion</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}