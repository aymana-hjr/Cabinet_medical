import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../Components/ui/card";
import { Button } from "../Components/ui/button";
import { Input } from "../Components/ui/input";
import { Badge } from "../Components/ui/badge";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  Calendar,
  User,
  MapPin,
  Download,
  Upload,
  Save,
  X,
  AlertTriangle,
  FileText,
  Tag,
} from "lucide-react";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
const [loadingMedicalRecords, setLoadingMedicalRecords] = useState(false);
const [medicalRecordsError, setMedicalRecordsError] = useState("");

  // États pour les nouvelles fonctionnalités
  const [sortBy, setSortBy] = useState("name"); // 'name', 'age', 'date'
  const [sortOrder, setSortOrder] = useState("asc"); // 'asc', 'desc'
  const [editingPatient, setEditingPatient] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [showMedicalFile, setShowMedicalFile] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showTagModal, setShowTagModal] = useState(false);
  const [patientForTags, setPatientForTags] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    dateNaissance: "",
    groupe_sanguin: "",
    adresse: "",
    tags: [],
  });
  const [addError, setAddError] = useState("");
  const [nextAppointment, setNextAppointment] = useState(null);
const [loadingNextAppointment, setLoadingNextAppointment] = useState(false);

const fetchNextAppointment = async (patientId) => {
  setLoadingNextAppointment(true);
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:5000/api/patients/${patientId}/rendezvous-a-venir`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      setNextAppointment(data[0] || null);
    } else {
      setNextAppointment(null);
    }
  } catch (e) {
    setNextAppointment(null);
  } finally {
    setLoadingNextAppointment(false);
  }
};

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    let filtered = patients.filter(
      (patient) =>
        patient.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.telephone?.includes(searchTerm)
    );

    // Tri des patients
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "name":
          aValue = `${a.prenom} ${a.nom}`.toLowerCase();
          bValue = `${b.prenom} ${b.nom}`.toLowerCase();
          break;
        case "age":
          aValue = getAge(a.dateNaissance);
          bValue = getAge(b.dateNaissance);
          break;
        case "date":
          aValue = new Date(a.created_at || a.dateNaissance);
          bValue = new Date(b.created_at || b.dateNaissance);
          break;
        default:
          aValue = `${a.prenom} ${a.nom}`.toLowerCase();
          bValue = `${b.prenom} ${b.nom}`.toLowerCase();
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredPatients(filtered);
  }, [searchTerm, patients, sortBy, sortOrder]);


  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Token d'authentification manquant");
        setLoading(false);
        return;
      }

      const response = await fetch("http://localhost:5000/api/patients", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPatients(data);
      } else {
        setError("Erreur lors de la récupération des patients");
      }
    } catch (error) {
      console.error("Erreur:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Non renseigné";
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  const getAge = (dateNaissance) => {
    if (!dateNaissance) return "Non renseigné";
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      return age - 1;
    }
    return age;
  };

  // Fonctions pour les nouvelles fonctionnalités
  const handleEditPatient = (patient) => {
    setEditingPatient({ ...patient });
  };

  const handleSavePatient = async () => {
    if (editingPatient) {
      try {
        const token = localStorage.getItem("token");
        // On complète l'objet avec tous les champs attendus par le backend
        const patientToSend = {
          ...editingPatient,
          numeroSecu: editingPatient.numeroSecu || null,
          antecedents: editingPatient.antecedents || null,
          allergies: editingPatient.allergies || null,
          photo_url: editingPatient.photo_url || null,
        };
        const response = await fetch(`http://localhost:5000/api/patients/${editingPatient.id}`, {
          method: "PUT",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(patientToSend),
        });
        if (response.ok) {
          setPatients(
            patients.map((p) => (p.id === editingPatient.id ? editingPatient : p))
          );
          setEditingPatient(null);
        } else {
          // Optionnel : afficher une erreur
        }
      } catch (e) {
        // Optionnel : afficher une erreur
      }
    }
  };

  const handleDeletePatient = (patient) => {
    setPatientToDelete(patient);
    setShowDeleteModal(true);
  };

  const confirmDeletePatient = () => {
    if (patientToDelete) {
      setPatients(patients.filter((p) => p.id !== patientToDelete.id));
      setShowDeleteModal(false);
      setPatientToDelete(null);
    }
  };

const handleViewMedicalFile = async (patient) => {
  setSelectedPatient(patient);
  setShowMedicalFile(true);
  setLoadingMedicalRecords(true);
  setMedicalRecordsError("");
  fetchNextAppointment(patient.id); // Ajoute cet appel ici
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/dossiers-medicaux`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (response.ok) {
      const data = await response.json();
      setMedicalRecords(data);
    } else {
      setMedicalRecordsError("Erreur lors du chargement du dossier médical");
      setMedicalRecords([]);
    }
  } catch (e) {
    setMedicalRecordsError("Erreur de connexion au serveur");
    setMedicalRecords([]);
  } finally {
    setLoadingMedicalRecords(false);
  }
};
  const handleAddTags = (patient) => {
    setPatientForTags(patient);
    setShowTagModal(true);
  };

  // Fonction pour obtenir le prochain RDV (simulation)
  const getNextAppointment = (patientId) => {
    // Simulation d'un prochain RDV
    const appointments = [
      { patientId: 1, date: "2025-07-28", time: "14:00", type: "Consultation" },
      { patientId: 2, date: "2025-07-30", time: "10:30", type: "Suivi" },
    ];
    return appointments.find((apt) => apt.patientId === patientId);
  };

  // Fonction pour obtenir l'historique médical (simulation)


  // Fonction pour exporter en CSV
  const exportToCSV = () => {
    const headers = [
      "Nom",
      "Prénom",
      "Email",
      "Téléphone",
      "Âge",
      "Groupe sanguin",
    ];
    const csvContent = [
      headers.join(","),
      ...patients.map((patient) =>
        [
          patient.nom || "",
          patient.prenom || "",
          patient.email || "",
          patient.telephone || "",
          getAge(patient.dateNaissance),
          patient.groupe_sanguin || "",
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "patients.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Fonction pour importer CSV
  const importFromCSV = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        const lines = text.split("\n");
        const newPatients = lines
          .slice(1)
          .map((line, index) => {
            const [nom, prenom, email, telephone, age, groupe_sanguin] =
              line.split(",");
            return {
              id: Date.now() + index,
              nom: nom?.trim(),
              prenom: prenom?.trim(),
              email: email?.trim(),
              telephone: telephone?.trim(),
              groupe_sanguin: groupe_sanguin?.trim(),
              dateNaissance: new Date(
                Date.now() - parseInt(age) * 365 * 24 * 60 * 60 * 1000
              )
                .toISOString()
                .split("T")[0],
            };
          })
          .filter((patient) => patient.nom && patient.prenom);

        setPatients([...patients, ...newPatients]);
      };
      reader.readAsText(file);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900/30 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header skeleton avec animation sophistiquée */}
          <div className="relative overflow-hidden bg-gradient-to-r from-white/95 via-blue-50/80 to-indigo-50/80 dark:from-slate-800/95 dark:via-slate-700/80 dark:to-indigo-900/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/30 dark:border-slate-700/50">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 animate-pulse"></div>
            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div className="space-y-4">
                <div className="h-12 bg-gradient-to-r from-slate-200 via-blue-200 to-indigo-200 dark:from-slate-600 dark:via-slate-500 dark:to-indigo-700 rounded-2xl w-64 animate-pulse shadow-lg"></div>
                <div className="h-6 bg-slate-200 dark:bg-slate-600 rounded-xl w-80 animate-pulse"></div>
              </div>
              <div className="flex gap-3">
                <div className="h-12 bg-gradient-to-r from-emerald-200 to-teal-200 dark:from-emerald-800 dark:to-teal-800 rounded-xl w-36 animate-pulse"></div>
                <div className="h-12 bg-gradient-to-r from-blue-200 to-indigo-200 dark:from-blue-800 dark:to-indigo-800 rounded-xl w-36 animate-pulse"></div>
                <div className="h-12 bg-gradient-to-r from-purple-200 to-pink-200 dark:from-purple-800 dark:to-pink-800 rounded-xl w-44 animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Stats cards skeleton avec animations décalées */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="group relative overflow-hidden bg-gradient-to-br from-white/90 via-slate-50/80 to-blue-50/60 dark:from-slate-800/90 dark:via-slate-700/80 dark:to-indigo-900/40 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/30 dark:border-slate-700/50 hover:shadow-2xl transition-all duration-500"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 animate-pulse"></div>
                <div className="relative flex items-center justify-between">
                  <div className="space-y-3">
                    <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded-lg w-28 animate-pulse"></div>
                    <div className="h-10 bg-gradient-to-r from-slate-200 via-blue-200 to-indigo-200 dark:from-slate-600 dark:via-slate-500 dark:to-indigo-700 rounded-xl w-20 animate-pulse shadow-md"></div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-24 animate-pulse"></div>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-200 via-indigo-200 to-purple-200 dark:from-blue-800 dark:via-indigo-800 dark:to-purple-800 rounded-2xl animate-pulse shadow-lg"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Search bar skeleton */}
          <div className="relative overflow-hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/30 dark:border-slate-700/50">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 animate-pulse"></div>
            <div className="relative h-14 bg-gradient-to-r from-slate-200 via-blue-100 to-indigo-100 dark:from-slate-600 dark:via-slate-500 dark:to-indigo-700 rounded-2xl animate-pulse shadow-inner"></div>
          </div>

          {/* Patient cards skeleton avec animations sophistiquées */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="group relative overflow-hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/30 dark:border-slate-700/50 hover:shadow-2xl hover:scale-105 transition-all duration-500"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 animate-pulse"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 animate-pulse"></div>
                <div className="relative space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-7 bg-gradient-to-r from-slate-200 via-blue-200 to-indigo-200 dark:from-slate-600 dark:via-slate-500 dark:to-indigo-700 rounded-xl w-40 animate-pulse shadow-md"></div>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4].map((j) => (
                        <div
                          key={j}
                          className="w-9 h-9 bg-slate-200 dark:bg-slate-600 rounded-xl animate-pulse shadow-sm"
                        ></div>
                      ))}
                    </div>
                  </div>
                  {[1, 2, 3, 4].map((j) => (
                    <div
                      key={j}
                      className="flex items-center gap-3 p-3 bg-slate-100/80 dark:bg-slate-700/50 rounded-xl"
                    >
                      <div className="w-5 h-5 bg-slate-200 dark:bg-slate-600 rounded animate-pulse"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded flex-1 animate-pulse"></div>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-600/50">
                    <div className="h-6 bg-gradient-to-r from-blue-200 to-indigo-200 dark:from-blue-800 dark:to-indigo-800 rounded-lg w-20 animate-pulse"></div>
                    <div className="h-6 bg-emerald-200 dark:bg-emerald-800 rounded-lg w-16 animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50/30 to-rose-50/30 dark:from-slate-900 dark:via-red-900/20 dark:to-rose-900/20 p-6 flex items-center justify-center">
        <div className="max-w-md w-full">
          <div className="relative overflow-hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-red-200/50 dark:border-red-800/50">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-rose-500/5 to-pink-500/5"></div>
            <div className="relative text-center space-y-6">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 via-rose-100 to-pink-100 dark:from-red-900/50 dark:via-rose-900/50 dark:to-pink-900/50 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <AlertTriangle className="w-10 h-10 text-red-500 dark:text-red-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-rose-600 dark:from-red-400 dark:to-rose-400 bg-clip-text text-transparent">
                  Erreur de chargement
                </h3>
                <p className="text-red-600 dark:text-red-400 leading-relaxed">
                  {error}
                </p>
              </div>
              <Button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Réessayer
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900/30 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header avec design ultra-moderne */}
        <div className="relative overflow-hidden bg-gradient-to-r from-white/95 via-blue-50/80 to-indigo-50/80 dark:from-slate-800/95 dark:via-slate-700/80 dark:to-indigo-900/50 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/30 dark:border-slate-700/50">
          {/* Effet de brillance subtil */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-pulse opacity-30"></div>
          
          <div className="relative">
            {/* Titre et description */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-6">
              <div className="space-y-2">
                <h1 className="text-5xl font-black bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 dark:from-slate-200 dark:via-blue-400 dark:to-indigo-400 bg-clip-text text-transparent leading-tight">
                  Patients
                </h1>
                <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">
                  Gérez votre liste de patients avec élégance et efficacité
                </p>
              </div>
              
              {/* Boutons d'action avec effets sophistiqués */}
              <div className="flex flex-wrap gap-3">

                

                
                <Button
                  className="group relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  onClick={() => setShowAddModal(true)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  <span>Nouveau Patient</span>
                </Button>
              </div>
            </div>

            {/* Contrôles de tri avec design sophistiqué */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white/60 dark:bg-slate-700/60 backdrop-blur-sm rounded-2xl p-4 border border-white/40 dark:border-slate-600/40">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Trier par:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-blue-300 backdrop-blur-sm shadow-sm"
                  >
                    <option value="name">Nom</option>
                    <option value="age">Âge</option>
                    <option value="date">Date d'ajout</option>
                  </select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                    className="group px-3 py-2 border-2 border-slate-200 dark:border-slate-600 hover:border-blue-300 transition-all duration-200 hover:scale-110 backdrop-blur-sm"
                  >
                    <span className={`text-lg transition-transform duration-300 ${sortOrder === "asc" ? "group-hover:-translate-y-1" : "group-hover:translate-y-1"}`}>
                      {sortOrder === "asc" ? "↑" : "↓"}
                    </span>
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <User className="w-4 h-4" />
                <span className="font-medium">
                  {filteredPatients.length} patient{filteredPatients.length !== 1 ? "s" : ""} trouvé{filteredPatients.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Input file caché pour l'import CSV */}
        <input
          id="csv-import"
          type="file"
          accept=".csv"
          onChange={importFromCSV}
          className="hidden"
        />

        {/* Statistiques avec design élégant et moderne */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="group border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-gradient-to-br from-blue-50/90 via-blue-100/70 to-indigo-100/50 dark:from-blue-900/30 dark:via-blue-800/20 dark:to-indigo-900/20 backdrop-blur-xl border border-white/30 dark:border-blue-800/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
                    Total Patients
                  </p>
                  <p className="text-4xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                    {patients.length}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    Enregistrés
                  </p>
                </div>
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-300">
                  <User className="w-8 h-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="group border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-gradient-to-br from-emerald-50/90 via-emerald-100/70 to-teal-100/50 dark:from-emerald-900/30 dark:via-emerald-800/20 dark:to-teal-900/20 backdrop-blur-xl border border-white/30 dark:border-emerald-800/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
                    RDV Confirmés
                  </p>
                  <p className="text-4xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                    {patients.reduce((sum, p) => sum + (p.rdv_confirmes || 0), 0)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    Ce mois
                  </p>
                </div>
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-300">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="group border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-gradient-to-br from-purple-50/90 via-purple-100/70 to-pink-100/50 dark:from-purple-900/30 dark:via-purple-800/20 dark:to-pink-900/20 backdrop-blur-xl border border-white/30 dark:border-purple-800/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1">
                    Nouveaux
                  </p>
                  <p className="text-4xl font-black bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                    {
                      patients.filter((p) => {
                        const createdDate = new Date(
                          p.created_at || p.dateNaissance
                        );
                        const thisMonth = new Date();
                        return (
                          createdDate.getMonth() === thisMonth.getMonth() &&
                          createdDate.getFullYear() === thisMonth.getFullYear()
                        );
                      }).length
                    }
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                    Ce mois
                  </p>
                </div>
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-300">
                  <User className="w-8 h-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barre de recherche avec design ultra-sophistiqué */}
        <div className="relative overflow-hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/30 dark:border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5"></div>
          <div className="relative">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 group-focus-within:scale-110 transition-all duration-200" />
              <Input
                placeholder="Rechercher un patient par nom, prénom, email ou téléphone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-4 py-4 text-lg border-2 border-slate-200 dark:border-slate-600 rounded-2xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 placeholder:text-slate-400 backdrop-blur-sm shadow-inner"
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 opacity-0 group-focus-within:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
            </div>
          </div>
        </div>

        {/* Grille de patients avec animations et design sophistiqué */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatients.map((patient, index) => {
            const isEditing = editingPatient?.id === patient.id;
            const nextAppointment = getNextAppointment(patient.id);

            return (
              <Card
                key={patient.id}
                className="group border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl overflow-hidden border border-white/30 dark:border-slate-700/50 rounded-2xl"
                style={{ 
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                {/* Barre de couleur en haut */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                
                {/* Effet de brillance au hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                
                <CardHeader className="pb-4 pt-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-indigo-600 dark:group-hover:from-blue-400 dark:group-hover:to-indigo-400 transition-all duration-300">
                      {isEditing ? (
                        <Input
                          value={editingPatient.prenom + " " + editingPatient.nom}
                          onChange={(e) => {
                            const [prenom, ...nomParts] =
                              e.target.value.split(" ");
                            setEditingPatient({
                              ...editingPatient,
                              prenom: prenom || "",
                              nom: nomParts.join(" ") || "",
                            });
                          }}
                          className="text-xl font-bold bg-transparent border-0 p-0 focus:ring-0"
                        />
                      ) : (
                        `${patient.prenom} ${patient.nom}`
                      )}
                    </CardTitle>
                    
                    {/* Boutons d'action avec micro-interactions avancées */}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-9 h-9 p-0 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:scale-110 hover:rotate-12 transition-all duration-200 border-blue-200 dark:border-blue-800"
                        onClick={() => handleViewMedicalFile(patient)}
                        title="Voir dossier médical"
                      >
                        <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-9 h-9 p-0 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:scale-110 hover:rotate-12 transition-all duration-200 border-emerald-200 dark:border-emerald-800"
                        onClick={() =>
                          isEditing
                            ? handleSavePatient()
                            : handleEditPatient(patient)
                        }
                        title={isEditing ? "Sauvegarder" : "Modifier"}
                      >
                        {isEditing ? (
                          <Save className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Edit className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-9 h-9 p-0 hover:bg-purple-50 dark:hover:bg-purple-900/30 hover:scale-110 hover:rotate-12 transition-all duration-200 border-purple-200 dark:border-purple-800"
                        onClick={() => handleAddTags(patient)}
                        title="Ajouter des tags"
                      >
                        <Tag className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-9 h-9 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 hover:scale-110 hover:rotate-12 transition-all duration-200 border-red-200 dark:border-red-800"
                        onClick={() => handleDeletePatient(patient)}
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Âge avec design sophistiqué */}
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-gradient-to-r from-slate-50/80 to-blue-50/60 dark:from-slate-700/50 dark:to-slate-600/30 p-3 rounded-xl hover:from-blue-50/80 hover:to-indigo-50/60 dark:hover:from-slate-600/50 dark:hover:to-indigo-900/30 transition-all duration-200 backdrop-blur-sm border border-white/40 dark:border-slate-600/40">
                    <Calendar className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform duration-200" />
                    <span className="font-medium">
                      Âge:{" "}
                      {isEditing ? (
                        <Input
                          value={getAge(editingPatient.dateNaissance)}
                          onChange={(e) => {
                            const age = parseInt(e.target.value);
                            const birthDate = new Date();
                            birthDate.setFullYear(birthDate.getFullYear() - age);
                            setEditingPatient({
                              ...editingPatient,
                              dateNaissance: birthDate
                                .toISOString()
                                .split("T")[0],
                            });
                          }}
                          className="w-16 bg-transparent border-0 p-0 focus:ring-0 text-center"
                        />
                      ) : (
                        getAge(patient.dateNaissance)
                      )}{" "}
                      ans
                    </span>
                  </div>

                  {/* Téléphone */}
                  {patient.telephone && (
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-gradient-to-r from-slate-50/80 to-emerald-50/60 dark:from-slate-700/50 dark:to-slate-600/30 p-3 rounded-xl hover:from-emerald-50/80 hover:to-teal-50/60 dark:hover:from-slate-600/50 dark:hover:to-emerald-900/30 transition-all duration-200 backdrop-blur-sm border border-white/40 dark:border-slate-600/40">
                      <Phone className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform duration-200" />
                      <span className="font-medium">
                        {isEditing ? (
                          <Input
                            value={editingPatient.telephone}
                            onChange={(e) =>
                              setEditingPatient({
                                ...editingPatient,
                                telephone: e.target.value,
                              })
                            }
                            className="bg-transparent border-0 p-0 focus:ring-0"
                          />
                        ) : (
                          patient.telephone
                        )}
                      </span>
                    </div>
                  )}

                  {/* Email */}
                  {patient.email && (
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-gradient-to-r from-slate-50/80 to-purple-50/60 dark:from-slate-700/50 dark:to-slate-600/30 p-3 rounded-xl hover:from-purple-50/80 hover:to-pink-50/60 dark:hover:from-slate-600/50 dark:hover:to-purple-900/30 transition-all duration-200 backdrop-blur-sm border border-white/40 dark:border-slate-600/40">
                      <Mail className="w-4 h-4 text-purple-500 group-hover:scale-110 transition-transform duration-200" />
                      <span className="truncate font-medium">
                        {isEditing ? (
                          <Input
                            value={editingPatient.email}
                            onChange={(e) =>
                              setEditingPatient({
                                ...editingPatient,
                                email: e.target.value,
                              })
                            }
                            className="bg-transparent border-0 p-0 focus:ring-0"
                          />
                        ) : (
                          patient.email
                        )}
                      </span>
                    </div>
                  )}

                  {/* Adresse */}
                  {patient.adresse && (
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 bg-gradient-to-r from-slate-50/80 to-orange-50/60 dark:from-slate-700/50 dark:to-slate-600/30 p-3 rounded-xl hover:from-orange-50/80 hover:to-amber-50/60 dark:hover:from-slate-600/50 dark:hover:to-orange-900/30 transition-all duration-200 backdrop-blur-sm border border-white/40 dark:border-slate-600/40">
                      <MapPin className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform duration-200" />
                      <span className="truncate font-medium">
                        {isEditing ? (
                          <Input
                            value={editingPatient.adresse}
                            onChange={(e) =>
                              setEditingPatient({
                                ...editingPatient,
                                adresse: e.target.value,
                              })
                            }
                            className="bg-transparent border-0 p-0 focus:ring-0"
                          />
                        ) : (
                          patient.adresse
                        )}
                      </span>
                    </div>
                  )}

                  {/* Prochain RDV avec design spécial */}
                  {nextAppointment && (
                    <div className="flex items-center gap-3 text-sm text-emerald-700 dark:text-emerald-300 bg-gradient-to-r from-emerald-50/90 to-teal-50/80 dark:from-emerald-900/30 dark:to-teal-900/20 p-3 rounded-xl border border-emerald-200/50 dark:border-emerald-800/50 backdrop-blur-sm">
                      <Calendar className="w-4 h-4 text-emerald-500 animate-pulse" />
                      <span className="font-semibold">
                        Prochain RDV:{" "}
                        {new Date(nextAppointment.date).toLocaleDateString(
                          "fr-FR"
                        )}{" "}
                        à {nextAppointment.time} - {nextAppointment.type}
                      </span>
                    </div>
                  )}

                  {/* Footer de la carte avec design élégant */}
                  <div className="flex items-center justify-between pt-4 border-t border-gradient-to-r from-slate-200/50 via-blue-200/30 to-indigo-200/50 dark:from-slate-600/50 dark:via-slate-500/30 dark:to-indigo-800/50">
                    <Badge
                      variant="secondary"
                      className="bg-gradient-to-r from-blue-100/80 via-indigo-100/60 to-purple-100/40 dark:from-blue-900/40 dark:via-indigo-900/30 dark:to-purple-900/20 text-blue-700 dark:text-blue-300 border-0 hover:scale-105 transition-transform duration-200 backdrop-blur-sm font-semibold"
                    >
                      {patient.groupe_sanguin || "Non renseigné"}
                    </Badge>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm"></div>
                      <span className="font-medium">Actif</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Message si aucun patient avec design élégant */}
        {filteredPatients.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="relative overflow-hidden bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-white/30 dark:border-slate-700/50 max-w-md mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-500/5 via-blue-500/5 to-indigo-500/5"></div>
              <div className="relative space-y-6">
                <div className="w-20 h-20 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 dark:from-slate-700 dark:via-slate-600 dark:to-indigo-800 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <User className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-500 dark:from-slate-300 dark:to-slate-500 bg-clip-text text-transparent">
                    Aucun patient trouvé
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400">
                    {searchTerm ? "Essayez de modifier votre recherche" : "Commencez par ajouter votre premier patient"}
                  </p>
                </div>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter un patient
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de confirmation de suppression avec design moderne */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="w-96 max-w-md mx-4 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-2xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 rounded-full flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-red-600 dark:text-red-400 text-lg">
                    Confirmer la suppression
                  </CardTitle>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Êtes-vous sûr de vouloir supprimer ce patient ?
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-700 dark:text-slate-300 mb-6 p-3 bg-slate-50/80 dark:bg-slate-700/50 rounded-lg border border-slate-200/50 dark:border-slate-600/50">
                <strong className="text-slate-800 dark:text-slate-200">
                  {patientToDelete?.prenom} {patientToDelete?.nom}
                </strong>{" "}
                sera définitivement supprimé de la base de données.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 border-2 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200"
                >
                  Annuler
                </Button>
                <Button
                  onClick={confirmDeletePatient}
                  className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Supprimer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal du dossier médical avec design sophistiqué */}
      {showMedicalFile && selectedPatient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-2xl">
            <CardHeader className="border-b border-slate-200/50 dark:border-slate-600/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 rounded-full flex items-center justify-center shadow-lg">
                    <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                      Dossier médical - {selectedPatient.prenom}{" "}
                      {selectedPatient.nom}
                    </CardTitle>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Historique complet des consultations et traitements
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMedicalFile(false)}
                  className="hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              {/* Informations du patient avec design moderne */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gradient-to-r from-slate-50/80 to-blue-50/60 dark:from-slate-800/50 dark:to-slate-700/30 rounded-2xl border border-white/40 dark:border-slate-600/40 backdrop-blur-sm">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 text-lg">
                    Informations personnelles
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="font-medium">Âge:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">{getAge(selectedPatient.dateNaissance)} ans</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-500" />
                      <span className="font-medium">Téléphone:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">{selectedPatient.telephone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-purple-500" />
                      <span className="font-medium">Email:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">{selectedPatient.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-rose-500" />
                      <span className="font-medium">Groupe sanguin:</span>{" "}
                      <Badge className="bg-gradient-to-r from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30 text-rose-700 dark:text-rose-300 border-0">
                        {selectedPatient.groupe_sanguin}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 text-lg">
                    Statistiques
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="font-medium">Nombre de RDV:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">{selectedPatient.nombre_rdv || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-500" />
                      <span className="font-medium">RDV confirmés:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">{selectedPatient.rdv_confirmes || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      <span className="font-medium">Dernière visite:</span>{" "}
                      <span className="text-slate-600 dark:text-slate-400">Il y a 2 semaines</span>
                    </div>
                  </div>
                </div>
              </div>

{/* Dossier médical réel */}
<div>
  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 text-lg">
    Dossier médical
  </h4>
  <div className="space-y-4">
    {loadingMedicalRecords ? (
      <div>Chargement...</div>
    ) : medicalRecordsError ? (
      <div className="text-red-500">{medicalRecordsError}</div>
    ) : medicalRecords.length === 0 ? (
      <div className="text-slate-500 italic">Aucun dossier médical trouvé.</div>
    ) : (
      medicalRecords.map((entry) => (
        <div
          key={entry.id}
          className="p-4 border border-slate-200/50 dark:border-slate-700/50 rounded-xl bg-gradient-to-r from-white/80 to-slate-50/60 dark:from-slate-800/50 dark:to-slate-700/30 backdrop-blur-sm hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {entry.motif || "Consultation"} -{" "}
              {new Date(entry.date_consultation).toLocaleDateString("fr-FR")}
            </span>
            <Badge variant="outline" className="text-xs bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300">
              {entry.motif || "Consultation"}
            </Badge>
          </div>
          <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <p>
              <span className="font-medium text-slate-700 dark:text-slate-300">Diagnostic:</span>{" "}
              {entry.diagnostic || "Non renseigné"}
            </p>
            <p>
              <span className="font-medium text-slate-700 dark:text-slate-300">Ordonnance:</span>{" "}
              {entry.ordonnance || "Non renseigné"}
            </p>
            <p>
              <span className="font-medium text-slate-700 dark:text-slate-300">Examens complémentaires:</span>{" "}
              {entry.examens_complementaires || "Non renseigné"}
            </p>
          </div>
        </div>
      ))
    )}
  </div>
</div>

{/* Prochains RDV avec design spécial */}
<div>
  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4 text-lg">
    Rendez-vous à venir
  </h4>
  <div className="p-6 bg-gradient-to-r from-emerald-50/90 to-teal-50/80 dark:from-emerald-900/30 dark:to-teal-900/20 border border-emerald-200/50 dark:border-emerald-800/50 rounded-xl backdrop-blur-sm">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
        <Calendar className="w-6 h-6 text-white" />
      </div>
      <div>
        {loadingNextAppointment ? (
          <p className="text-emerald-800 dark:text-emerald-200">Chargement...</p>
        ) : nextAppointment ? (
          <>
            <p className="font-bold text-emerald-800 dark:text-emerald-200 text-lg">
              Prochain RDV: {new Date(nextAppointment.date_rdv).toLocaleDateString("fr-FR")} à {new Date(nextAppointment.date_rdv).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              {nextAppointment.motif || "Consultation"}
            </p>
            <p className="text-xs text-emerald-400">
              Avec Dr. {nextAppointment.medecin_prenom} {nextAppointment.medecin_nom}
            </p>
          </>
        ) : (
          <p className="text-slate-400 italic">Aucun rendez-vous à venir.</p>
        )}
      </div>
    </div>
  </div>
</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal pour ajouter des tags avec design moderne */}
      {showTagModal && patientForTags && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="w-96 max-w-md mx-4 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-2xl">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 rounded-full flex items-center justify-center shadow-lg">
                  <Tag className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <CardTitle className="text-lg bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">Tags médicaux</CardTitle>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Ajouter des tags pour {patientForTags.prenom}{" "}
                    {patientForTags.nom}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 block">
                  Tags existants
                </label>
                <div className="flex flex-wrap gap-2 mb-4 p-3 bg-slate-50/80 dark:bg-slate-700/50 rounded-xl border border-slate-200/50 dark:border-slate-600/50 min-h-[3rem]">
                  {(patientForTags.tags || []).length === 0 ? (
                    <span className="text-slate-400 dark:text-slate-500 text-sm italic">Aucun tag ajouté</span>
                  ) : (
                    (patientForTags.tags || []).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:scale-105 transition-transform duration-200">
                        {tag}
                        <button
                          onClick={() => {
                            const updatedTags = patientForTags.tags.filter(
                              (_, i) => i !== index
                            );
                            setPatients(
                              patients.map((p) =>
                                p.id === patientForTags.id
                                  ? { ...p, tags: updatedTags }
                                  : p
                              )
                            );
                          }}
                          className="ml-2 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                        >
                          ×
                        </button>
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 block">
                  Ajouter un tag
                </label>
                <div className="flex gap-3">
                  <Input
                    placeholder="Ex: diabète, hypertension..."
                    className="flex-1 border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-200"
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && e.target.value.trim()) {
                        const newTag = e.target.value.trim();
                        const updatedTags = [
                          ...(patientForTags.tags || []),
                          newTag,
                        ];
                        setPatients(
                          patients.map((p) =>
                            p.id === patientForTags.id
                              ? { ...p, tags: updatedTags }
                              : p
                          )
                        );
                        e.target.value = "";
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                    onClick={() => {
                      const input = document.querySelector(
                        'input[placeholder*="Ex: diabète"]'
                      );
                      if (input && input.value.trim()) {
                        const newTag = input.value.trim();
                        const updatedTags = [
                          ...(patientForTags.tags || []),
                          newTag,
                        ];
                        setPatients(
                          patients.map((p) =>
                            p.id === patientForTags.id
                              ? { ...p, tags: updatedTags }
                              : p
                          )
                        );
                        input.value = "";
                      }
                    }}
                  >
                    Ajouter
                  </Button>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-200/50 dark:border-slate-600/50">
                <Button
                  variant="outline"
                  onClick={() => setShowTagModal(false)}
                  className="flex-1 border-2 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200"
                >
                  Fermer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Modal d'ajout de patient avec design sophistiqué */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-2xl">
            <CardHeader className="border-b border-slate-200/50 dark:border-slate-600/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 rounded-full flex items-center justify-center shadow-lg">
                    <Plus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-xl bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">Ajouter un patient</CardTitle>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                  className="hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              {addError && (
                <div className="p-4 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-red-600 dark:text-red-400 text-sm font-medium">{addError}</span>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nom *</label>
                  <Input
                    placeholder="Nom de famille"
                    value={newPatient.nom}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, nom: e.target.value })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Prénom *</label>
                  <Input
                    placeholder="Prénom"
                    value={newPatient.prenom}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, prenom: e.target.value })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email</label>
                  <Input
                    placeholder="adresse@email.com"
                    type="email"
                    value={newPatient.email}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, email: e.target.value })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Téléphone</label>
                  <Input
                    placeholder="01 23 45 67 89"
                    value={newPatient.telephone}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, telephone: e.target.value })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Date de naissance</label>
                  <Input
                    type="date"
                    value={newPatient.dateNaissance}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        dateNaissance: e.target.value,
                      })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Groupe sanguin</label>
                  <Input
                    placeholder="A+, B-, O+, AB-..."
                    value={newPatient.groupe_sanguin}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        groupe_sanguin: e.target.value,
                      })
                    }
                    className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Adresse</label>
                <Input
                  placeholder="Adresse complète"
                  value={newPatient.adresse}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, adresse: e.target.value })
                  }
                  className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tags médicaux</label>
                <Input
                  placeholder="Ajouter un tag et appuyer sur Entrée"
                  className="border-2 border-slate-200 dark:border-slate-600 rounded-xl bg-white/90 dark:bg-slate-800/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.value.trim()) {
                      const newTag = e.target.value.trim();
                      setNewPatient({
                        ...newPatient,
                        tags: [...(newPatient.tags || []), newTag],
                      });
                      e.target.value = "";
                    }
                  }}
                />
                {newPatient.tags && newPatient.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50/80 dark:bg-slate-700/50 rounded-xl border border-slate-200/50 dark:border-slate-600/50">
                    {newPatient.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="text-xs bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300"
                      >
                        {tag}
                        <button
                          onClick={() => {
                            setNewPatient({
                              ...newPatient,
                              tags: newPatient.tags.filter((_, i) => i !== index),
                            });
                          }}
                          className="ml-2 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-6 border-t border-slate-200/50 dark:border-slate-600/50">
                <Button
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border-2 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200"
                >
                  Annuler
                </Button>
                <Button
                  onClick={async () => {
                    if (!newPatient.nom || !newPatient.prenom) {
                      setAddError("Le nom et le prénom sont obligatoires");
                      return;
                    }
                    setAddError("");
                    try {
                      const token = localStorage.getItem("token");
                      const response = await fetch("http://localhost:5000/api/patients", {
                        method: "POST",
                        headers: {
                          "Authorization": `Bearer ${token}`,
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify(newPatient),
                      });
                      if (response.ok) {
                        const data = await response.json();
                        setPatients([
                          {
                            ...newPatient,
                            id: data.id,
                            nombre_rdv: 0,
                            rdv_confirmes: 0,
                            created_at: new Date().toISOString(),
                          },
                          ...patients,
                        ]);
                        setNewPatient({
                          nom: "",
                          prenom: "",
                          email: "",
                          telephone: "",
                          dateNaissance: "",
                          groupe_sanguin: "",
                          adresse: "",
                          tags: [],
                        });
                        setShowAddModal(false);
                      } else {
                        const err = await response.json();
                        setAddError(err.message || "Erreur lors de l'ajout du patient");
                      }
                    } catch (e) {
                      setAddError("Erreur de connexion au serveur");
                    }
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter le patient
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

