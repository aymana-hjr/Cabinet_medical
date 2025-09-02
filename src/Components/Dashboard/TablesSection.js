"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import {
  Clock,
  User,
  Calendar,
  Sparkles,
  Heart,
  Phone,
  Mail,
  Star,
  ChevronRight,
  Activity,
  Stethoscope,
  Plus,
  Search,

  Edit,
  
  Eye,
  MapPin,
  Clock as ClockIcon,
  AlertCircle,
  CheckCircle,

  Users as UsersIcon,
  Calendar as CalendarIcon,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

function getStatutBadge(statut) {
  const variants = {
    Confirmé: "bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg shadow-green-500/25 border-0",
    "En attente": "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25 border-0",
    Annulé: "bg-gradient-to-r from-red-400 to-pink-500 text-white shadow-lg shadow-red-500/25 border-0"
  };
  return variants[statut] || variants["En attente"];
}





export function TablesSection() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedRdv, setSelectedRdv] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tous");
  const [viewMode, setViewMode] = useState("cards"); // "cards" ou "table"

  const [derniersPatientsData, setDerniersPatientsData] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [prochainsRdvData, setProchainsRdvData] = useState([]);
  const [loadingRdv, setLoadingRdv] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    const fetchData = async () => {
      try {
        setLoadingPatients(true);
        setLoadingRdv(true);
        setError(null);
        
        // Patients - with error handling and timeout
        const patientsResponse = await Promise.race([
          fetch('http://localhost:5000/api/dashboard/derniers-patients', {
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timeout')), 8000)
          )
        ]);

        if (!patientsResponse.ok) {
          const errorData = await patientsResponse.json();
          throw new Error(errorData.message || 'Failed to fetch patients');
        }

        const patientsData = await patientsResponse.json();
        if (!patientsData.success) {
          throw new Error(patientsData.message || 'Failed to load patient data');
        }

        setDerniersPatientsData(patientsData.data.map(p => ({
          ...p,
          avatar: p.photo_url || "/placeholder.svg"
        })));
        
        // Rendez-vous - with error handling and timeout
        const rdvResponse = await Promise.race([
          fetch('http://localhost:5000/api/dashboard/prochains-rendezvous', {
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timeout')), 8000)
          )
        ]);

        if (!rdvResponse.ok) {
          const errorData = await rdvResponse.json();
          throw new Error(errorData.message || 'Failed to fetch appointments');
        }

        const rdvData = await rdvResponse.json();
        if (!rdvData.success) {
          throw new Error(rdvData.message || 'Failed to load appointment data');
        }

        setProchainsRdvData(rdvData.data.map(rdv => ({
          ...rdv,
          date_rdv: new Date(rdv.date_rdv)
        })));
        
      } catch (err) {
        console.error('API Error:', err);
        setError(err.message || 'An error occurred while fetching data');
        
        // Show more detailed error messages
        if (err.message.includes('token')) {
          setError('Session expired. Please log in again.');
        } else if (err.message.includes('timeout')) {
          setError('Server is taking too long to respond. Please try again.');
        }
      } finally {
        setLoadingPatients(false);
        setLoadingRdv(false);
      }
    };
    
    fetchData();
  }, []);

  // Filtrage des données
  const filteredPatients = derniersPatientsData.filter(patient =>
    patient.nom?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.prenom?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRdv = prochainsRdvData.filter(rdv => {
    const matchesSearch = rdv.patient_nom?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rdv.patient_prenom?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "Tous" || rdv.statut === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-6">
      {/* Header amélioré avec statistiques */}
      <div className="max-w-7xl mx-auto mb-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">
            Gestion des Rendez-vous
          </h1>
          <p className="text-black text-lg mb-6">
            {currentTime.toLocaleDateString("fr-FR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            •{" "}
            {currentTime.toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          
          {/* Statistiques rapides */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/30"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                  <UsersIcon className="w-5 h-5 text-white" />
                </div>
                                 <div>
                   <p className="text-2xl font-bold text-black">{derniersPatientsData.length}</p>
                   <p className="text-sm text-black">Patients</p>
                 </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/30"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                  <CalendarIcon className="w-5 h-5 text-white" />
                </div>
                                 <div>
                   <p className="text-2xl font-bold text-black">{prochainsRdvData.length}</p>
                   <p className="text-sm text-black">RDV Aujourd'hui</p>
                 </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/30"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl">
                  <ClockIcon className="w-5 h-5 text-white" />
                </div>
                                 <div>
                   <p className="text-2xl font-bold text-black">
                     {prochainsRdvData.filter(rdv => rdv.statut === "En attente").length}
                   </p>
                   <p className="text-sm text-black">En Attente</p>
                 </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/30"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                                 <div>
                   <p className="text-2xl font-bold text-black">
                     {prochainsRdvData.filter(rdv => rdv.statut === "Confirmé").length}
                   </p>
                   <p className="text-sm text-black">Confirmés</p>
                 </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Barre de recherche et filtres */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/30 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                             <input
                 type="text"
                 placeholder="Rechercher patients ou rendez-vous..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 text-black placeholder-black"
               />
            </div>
            
            <div className="flex gap-2">
                             <select
                 value={filterStatus}
                 onChange={(e) => setFilterStatus(e.target.value)}
                 className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 text-black"
               >
                <option value="Tous">Tous les statuts</option>
                <option value="Confirmé">Confirmés</option>
                <option value="En attente">En attente</option>
                <option value="Annulé">Annulés</option>
              </select>
              
              <Button
                onClick={() => setViewMode(viewMode === "cards" ? "table" : "cards")}
                className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                {viewMode === "cards" ? "Vue Tableau" : "Vue Cartes"}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        {/* Derniers Patients */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="group"
        >
          <Card className="relative overflow-hidden bg-white/90 backdrop-blur-xl border-0 shadow-2xl shadow-purple-500/10 hover:shadow-purple-500/25 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2">
            {/* Effets de fond */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-4 right-4 w-2 h-2 bg-purple-400 rounded-full animate-ping opacity-75"></div>
            <div className="absolute top-8 right-8 w-1 h-1 bg-pink-400 rounded-full animate-pulse"></div>

            <CardHeader className="relative z-10 pb-6">
                             <CardTitle className="flex items-center gap-4 text-2xl font-bold text-black">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                  <User className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <span>Derniers Patients</span>
                  <p className="text-sm text-black font-normal mt-1">Consultations récentes et suivis</p>
                </div>
                <Sparkles className="w-6 h-6 text-purple-500 animate-pulse" />
              </CardTitle>
            </CardHeader>

            <CardContent className="relative z-10 space-y-4 max-h-[500px] overflow-y-auto">
              {error ? (
                <div className="text-center text-red-500 py-8">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
                  {error}
                </div>
              ) : loadingPatients ? (
                                 <div className="text-center text-black py-8">
                   <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                   Chargement des patients...
                 </div>
              ) : filteredPatients.length === 0 ? (
                                 <div className="text-center text-black py-8">
                   <User className="w-12 h-12 mx-auto mb-4 text-black" />
                   Aucun patient trouvé
                 </div>
              ) : (
                <AnimatePresence>
                  {filteredPatients.map((patient, index) => (
                    <motion.div
                      key={patient.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.1 }}
                      className="group/item relative p-5 rounded-3xl bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-sm border border-white/30 hover:from-white/90 hover:to-white/80 hover:shadow-2xl hover:shadow-purple-500/15 transition-all duration-300 cursor-pointer transform hover:scale-[1.02]"
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <Avatar className="w-16 h-16 group-hover/item:scale-110 transition-transform duration-300 ring-4 ring-purple-200/50 group-hover/item:ring-purple-400/70 shadow-lg">
                            <AvatarImage src={patient.avatar || "/placeholder.svg"} alt={patient.nom} />
                            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white font-bold text-lg">
                              {patient.nom?.charAt(0)}{patient.prenom?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                                                           <h3 className="font-bold text-black group-hover/item:text-purple-700 transition-colors text-lg">
                               {patient.nom} {patient.prenom}
                             </h3>
                             <p className="text-sm text-black font-medium flex items-center gap-2">
                               <Clock className="w-4 h-4" />
                               {patient.age} ans • {patient.telephone}
                             </p>
                            </div>
                            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold px-3 py-1 rounded-full text-xs shadow-lg">
                              Patient
                            </Badge>
                          </div>

                          <div className="space-y-2 mb-3">
                                                         <div className="flex items-center gap-2 text-sm text-black">
                               <MapPin className="w-4 h-4 text-black" />
                               <span>Adresse du patient</span>
                             </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-purple-100 hover:text-purple-700 transition-colors"
                              >
                                <Phone className="w-3 h-3 mr-1" />
                                Appeler
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-purple-100 hover:text-purple-700 transition-colors"
                              >
                                <Mail className="w-3 h-3 mr-1" />
                                Email
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-purple-100 hover:text-purple-700 transition-colors"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Voir
                              </Button>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover/item:text-purple-500 group-hover/item:translate-x-1 transition-all duration-200" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Prochains RDV */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="group"
        >
          <Card className="relative overflow-hidden bg-white/90 backdrop-blur-xl border-0 shadow-2xl shadow-cyan-500/10 hover:shadow-cyan-500/25 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-4 right-4 w-2 h-2 bg-cyan-400 rounded-full animate-ping opacity-75"></div>
            <div className="absolute top-8 right-8 w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>

            <CardHeader className="relative z-10 pb-6">
                             <CardTitle className="flex items-center gap-4 text-2xl font-bold text-black">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <span>Prochains RDV</span>
                  <p className="text-sm text-black font-normal mt-1">Planning de la journée</p>
                </div>
                <Heart className="w-6 h-6 text-cyan-500 animate-pulse" />
              </CardTitle>
            </CardHeader>

            <CardContent className="relative z-10 space-y-4 max-h-[500px] overflow-y-auto">
              {error ? (
                <div className="text-center text-red-500 py-8">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
                  {error}
                </div>
              ) : loadingRdv ? (
                                 <div className="text-center text-black py-8">
                   <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
                   Chargement des rendez-vous...
                 </div>
              ) : filteredRdv.length === 0 ? (
                                 <div className="text-center text-black py-8">
                   <Calendar className="w-12 h-12 mx-auto mb-4 text-black" />
                   Aucun rendez-vous trouvé
                 </div>
              ) : (
                <AnimatePresence>
                  {filteredRdv.map((rdv, index) => (
                    <motion.div
                      key={rdv.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.1 }}
                      className="group/item relative p-5 rounded-3xl bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-sm border border-white/30 hover:from-white/90 hover:to-white/80 hover:shadow-2xl hover:shadow-cyan-500/15 transition-all duration-300 cursor-pointer transform hover:scale-[1.02]"
                      onClick={() => setSelectedRdv(rdv)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-3xl flex items-center justify-center text-white font-bold text-lg shadow-xl group-hover/item:scale-110 group-hover/item:rotate-6 transition-all duration-300">
                            {new Date(rdv.date_rdv).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                                                           <h3 className="font-bold text-black group-hover/item:text-cyan-700 transition-colors text-lg">
                               {rdv.patient_nom} {rdv.patient_prenom}
                             </h3>
                             <p className="text-sm text-black font-medium flex items-center gap-2">
                               <User className="w-4 h-4" />
                               {rdv.patient_age} ans • Dr. {rdv.medecin_nom}
                             </p>
                             <p className="text-xs text-black flex items-center gap-1 mt-1">
                               <Stethoscope className="w-3 h-3" />
                               {rdv.specialite}
                             </p>
                            </div>
                            <Badge className={`${getStatutBadge(rdv.statut)} font-semibold px-3 py-1 rounded-full text-xs shadow-lg`}>
                              {rdv.statut}
                            </Badge>
                          </div>

                          <div className="bg-gradient-to-r from-slate-50/80 to-slate-100/80 rounded-2xl p-3 mb-3 border border-slate-200/50">
                                                         <p className="text-sm font-medium text-black mb-1 flex items-center gap-2">
                               <Activity className="w-4 h-4" />
                               Motif:
                             </p>
                             <p className="text-sm text-black">{rdv.motif}</p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-cyan-100 hover:text-cyan-700 transition-colors"
                              >
                                <Phone className="w-3 h-3 mr-1" />
                                Appeler
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-cyan-100 hover:text-cyan-700 transition-colors"
                              >
                                <Edit className="w-3 h-3 mr-1" />
                                Modifier
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 px-3 text-xs hover:bg-cyan-100 hover:text-cyan-700 transition-colors"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Voir
                              </Button>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover/item:text-cyan-500 group-hover/item:translate-x-1 transition-all duration-200" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bouton d'ajout flottant */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-8 right-8 z-50"
      >
        <Button
          className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:scale-110"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </motion.div>

      <style jsx="true">{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default TablesSection;