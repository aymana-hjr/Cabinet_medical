"use client";

import { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import "../react-select-custom.css";
import {
  Calendar,
  Clock,
  Plus,
  Search,
  User,
  Phone,
  Mail,
  Filter,
  MoreVertical,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Users,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const motifsSuggeres = [
  "Consultation générale",
  "Suivi traitement",
  "Première consultation",
  "Contrôle post-opératoire",
  "Bilan de santé",
  "Vaccination",
  "Certificat médical",
  "Renouvellement ordonnance",
];

const STATUT_CONFIG = {
  "En attente": {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    icon: AlertCircle,
    label: "En attente",
  },
  Confirmé: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    icon: CheckCircle,
    label: "Confirmé",
  },
  Annulé: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    icon: XCircle,
    label: "Annulé",
  },
};
// URGENCE_CONFIG removed as urgency is no longer used.

const DUREE_OPTIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "1 heure" },
  { value: 90, label: "1h30" },
  { value: 120, label: "2 heures" },
];

const VIEW_MODES = [
  { id: "liste", label: "Liste des rendez-vous", icon: Users },
  { id: "agenda", label: "Vue agenda", icon: Calendar },
  { id: "jour", label: "Planning du jour", icon: Clock },
];

function EditRendezVousForm({
  rendezVous,
  setRendezVous,
  onClose,
  onSubmit,
  isSubmitting,
  patients,
  medecinsList,
  motifsSuggeres,
}) {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRendezVous((prev) => ({ ...prev, [name]: value }));
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(rendezVous);
      }}
    >
      <div className="p-6 space-y-6">
        {/* Informations patient */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Sélection du patient
          </h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient *
            </label>
            <Select
              options={patients.map((p) => ({
                value: p.id,
                label: `${p.prenom} ${p.nom}`,
                patient: p,
              }))}
              // Après (correct)
              value={
                rendezVous.patientId
                  ? {
                      value: rendezVous.patientId,
                      label: `${rendezVous.patientPrenom} ${rendezVous.patientNom}`,
                    }
                  : null
              }
              onChange={(selected) => {
                if (selected) {
                  setRendezVous((prev) => ({
                    ...prev,
                    patientId: selected.value,
                    patientNom: selected.patient.nom,
                    patientPrenom: selected.patient.prenom,
                    telephone: selected.patient.telephone,
                    email: selected.patient.email,
                    age: selected.patient.age || "",
                    numeroSecu: selected.patient.numeroSecu || "",
                  }));
                } else {
                  setRendezVous((prev) => ({
                    ...prev,
                    patientId: "",
                    patientNom: "",
                    patientPrenom: "",
                  }));
                }
              }}
              placeholder="Rechercher un patient..."
              noOptionsMessage={() => "Aucun patient trouvé"}
              isClearable
              className="react-select-container"
              classNamePrefix="react-select"
              isDisabled={isSubmitting}
              required
            />
          </div>
        </div>
        {/* Contact */}
        {/* Contact */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Phone className="h-5 w-5 text-green-600" />
            Contact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Téléphone *
              </label>
              <input
                type="tel"
                name="telephone"
                value={rendezVous.telephone}
                readOnly
                placeholder="06 12 34 56 78"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none focus:ring-0 focus:border-gray-200 transition-all duration-200"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={rendezVous.email}
                readOnly
                placeholder="patient@email.com"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none focus:ring-0 focus:border-gray-200 transition-all duration-200"
                disabled
              />
            </div>
          </div>
        </div>
        {/* Rendez-vous */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-purple-600" />
            Détails du rendez-vous
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                name="date"
                value={rendezVous.date}
                onChange={handleInputChange}
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                required
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Heure *
              </label>
              <input
                type="time"
                name="heure"
                value={rendezVous.heure}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                required
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Durée
              </label>
              <select
                name="duree"
                value={rendezVous.duree}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                disabled={isSubmitting}
              >
                {DUREE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Médecin *
              </label>
              <Select
                options={medecinsList.map((m) => ({
                  value: m.id,
                  label: `${m.prenom} ${m.nom} - ${m.specialite}`,
                  medecin: m,
                }))}
                value={
                  rendezVous.medecinId
                    ? {
                        value: rendezVous.medecinId,
                        label: rendezVous.medecin,
                      }
                    : null
                }
                onChange={(selected) => {
                  if (selected) {
                    const medecin = medecinsList.find(
                      (m) => m.id === selected.value
                    );
                    setRendezVous((prev) => ({
                      ...prev,
                      medecinId: selected.value,
                      medecin: `${medecin.prenom} ${medecin.nom}`,
                      specialite: medecin.specialite,
                    }));
                  } else {
                    setRendezVous((prev) => ({
                      ...prev,
                      medecinId: "",
                      medecin: "",
                      specialite: "",
                    }));
                  }
                }}
                placeholder="Sélectionner un médecin..."
                noOptionsMessage={() => "Aucun médecin trouvé"}
                className="react-select-container"
                classNamePrefix="react-select"
                isDisabled={isSubmitting}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motif de consultation *
            </label>
            <input
              type="text"
              name="motif"
              value={rendezVous.motif}
              onChange={handleInputChange}
              placeholder="Ex: Consultation générale, Suivi..."
              list="motifs-suggeres"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              required
              disabled={isSubmitting}
            />
            <datalist id="motifs-suggeres">
              {motifsSuggeres.map((motif) => (
                <option key={motif} value={motif} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (optionnel)
            </label>
            <textarea
              name="notes"
              value={rendezVous.notes}
              onChange={handleInputChange}
              placeholder="Notes additionnelles, instructions spéciales..."
              rows="3"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
              disabled={isSubmitting}
            />
          </div>
        </div>
      </div>
      {/* Actions */}
      <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 px-6 py-4 rounded-b-2xl">
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 md:px-6 md:py-3 text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={isSubmitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={
              isSubmitting ||
              !rendezVous.patientId ||
              !rendezVous.date ||
              !rendezVous.heure ||
              !rendezVous.medecinId ||
              !rendezVous.motif
            }
            className="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow hover:shadow-md flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Modification...
              </>
            ) : (
              <>
                <Edit3 className="h-4 w-4" />
                Modifier le rendez-vous
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function RendezVousPage() {
  const [rendezVous, setRendezVous] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState("tous");
  const [filterMedecin, setFilterMedecin] = useState("tous");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedRendezVous, setSelectedRendezVous] = useState(null);
  const [editRendezVous, setEditRendezVous] = useState(null);
  const [viewMode, setViewMode] = useState("liste");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Nouveaux états pour listes dynamiques
  const [patients, setPatients] = useState([]);
  const [medecinsList, setMedecinsList] = useState([]);

  const [newRendezVous, setNewRendezVous] = useState({
    patientId: "",
    patientNom: "",
    patientPrenom: "",
    telephone: "",
    email: "",
    date: "",
    heure: "",
    duree: 30,
    motif: "",
    statut: "En attente",
    medecinId: "",
    medecin: "",
    specialite: "",
    age: "",
    numeroSecu: "",
  });

  // Fonction pour modifier un rendez-vous existant
  const handleEditRendezVous = async (rdv) => {
    setIsSubmitting(true);
    setError(null);
    try {
      // Essayer d'abord avec la route secrétaire
      let response = await fetch(
        `http://localhost:5000/api/secretaire/rendezvous/${rdv.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(rdv),
        }
      );
      if (!response.ok) {
        response = await fetch(
          `http://localhost:5000/api/rendezvous/${rdv.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(rdv),
          }
        );
      }
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            `Erreur ${response.status}: Impossible de modifier le rendez-vous`
        );
      }
      await fetchRendezVous();
    } catch (err) {
      console.error("Erreur lors de la modification du rendez-vous:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonction pour charger les rendez-vous depuis l'API
  const fetchRendezVous = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let response = await fetch(
        "http://localhost:5000/api/secretaire/rendezvous"
      );
      if (!response.ok) {
        response = await fetch("http://localhost:5000/api/rendezvous");
      }
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            `Erreur ${response.status}: Impossible de charger les rendez-vous`
        );
      }
      const data = await response.json();
      // Ajoutez une durée par défaut si nécessaire
      const rdvArray =
        data.success && Array.isArray(data.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
      const rendezVousWithDuration = rdvArray.map((rdv) => ({
        ...rdv,
        duree: rdv.duree || 30,
      }));
      setRendezVous(rendezVousWithDuration);
    } catch (err) {
      console.error("Erreur lors du chargement des rendez-vous:", err);
      setError(err.message);
      setRendezVous([]);
    } finally {
      setIsLoading(false);
    }
  };
  // Fonctions de fetch pour patients et medecins dynamiques
  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError(
          "Session expirée ou non authentifiée. Veuillez vous reconnecter."
        );
        setPatients([]);
        return;
      }
      const response = await fetch("http://localhost:5000/api/patients", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error("Erreur lors du chargement des patients");
      const data = await response.json();
      setPatients(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setPatients([]);
    }
  };

  const fetchMedecins = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/medecins");
      if (!response.ok)
        throw new Error("Erreur lors du chargement des médecins");
      const data = await response.json();
      setMedecinsList(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchRendezVous();
    fetchPatients();
    fetchMedecins();
  }, []);

  // Animation d'entrée
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Filtrer les rendez-vous avec memo pour optimisation
  const filteredRendezVous = useMemo(() => {
    return rendezVous.filter((rdv) => {
      const matchSearch =
        searchTerm === "" ||
        `${rdv.patientPrenom} ${rdv.patientNom}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        rdv.motif.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rdv.medecin.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatut =
        filterStatut === "tous" || rdv.statut === filterStatut;
      const matchMedecin =
        filterMedecin === "tous" || rdv.medecin === filterMedecin;
      const matchDate = viewMode !== "jour" || rdv.date === selectedDate;
      return matchSearch && matchStatut && matchMedecin && matchDate;
    });
  }, [
    rendezVous,
    searchTerm,
    filterStatut,
    filterMedecin,
    selectedDate,
    viewMode,
  ]);

  // Statistiques
  const stats = useMemo(
    () => ({
      total: rendezVous.length,
      confirmés: rendezVous.filter((rdv) => rdv.statut === "Confirmé").length,
      enAttente: rendezVous.filter((rdv) => rdv.statut === "En attente").length,
    }),
    [rendezVous]
  );

  // Rendez-vous du jour sélectionné
  const rendezVousDuJour = useMemo(
    () => filteredRendezVous.filter((rdv) => rdv.date === selectedDate),
    [filteredRendezVous, selectedDate]
  );

  const getMedecinColor = (medecin) => {
    const medecinData = medecinsList.find((m) => m.nom === medecin);
    return medecinData?.couleur || "blue";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRendezVous((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Mapping statuts front -> back pour l'envoi API
  const STATUS_MAP_FRONT_TO_DB = {
    "En attente": "en_attente",
    Confirmé: "confirme",
    Annulé: "annule",
    // fallback
    en_attente: "en_attente",
    confirme: "confirme",
    annule: "annule",
  };

  const handleAddRendezVous = async () => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Formatage de la date et heure pour correspondre au format DATETIME de la base de données
      const dateTime = `${newRendezVous.date} ${newRendezVous.heure}:00`;
      
      // Création de l'objet avec uniquement les champs présents dans la table rendezvous
      const rdvData = {
        patient_id: newRendezVous.patientId,
        medecin_id: newRendezVous.medecinId,
        date_rdv: dateTime,
        motif: newRendezVous.motif,
        statut: "En attente"
      };

      const response = await fetch(
        "http://localhost:5000/api/secretaire/rendezvous",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(rdvData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur ${response.status}`);
      }

      await fetchRendezVous();
      setIsDialogOpen(false);
      resetForm();
    } catch (err) {
      console.error("Erreur:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewRendezVous({
      // Champs essentiels pour la base de données
      patientId: '',
      medecinId: '',
      date: '',
      heure: '',
      motif: '',
      
      // Champs pour l'affichage dans l'interface
      patientNom: '',
      patientPrenom: '',
      telephone: '',
      email: '',
      duree: 30,
      statut: 'En attente',
      medecin: '',
      specialite: '',
      notes: ''
    });
  };

  // Suppression API
  const handleDeleteRendezVous = async (id) => {
    setIsSubmitting(true);
    setError(null);
    try {
      // Essayer directement avec la route secrétaire qui est plus adaptée à ce composant
      let response = await fetch(
        `http://localhost:5000/api/secretaire/rendezvous/${id}`,
        {
          method: "DELETE",
        }
      );

      // Si la première requête échoue, essayer avec la route standard comme fallback
      if (!response.ok) {
        response = await fetch(`http://localhost:5000/api/rendezvous/${id}`, {
          method: "DELETE",
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
            `Erreur ${response.status}: Impossible de supprimer le rendez-vous`
        );
      }

      // Rafraîchir la liste des rendez-vous
      await fetchRendezVous();
    } catch (err) {
      console.error("Erreur lors de la suppression du rendez-vous:", err);
      setError(err.message || "Erreur lors de la suppression du rendez-vous");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Trouver le rendez-vous actuel pour obtenir toutes ses données
      const currentRdv = rendezVous.find((rdv) => rdv.id === id);

      if (!currentRdv) {
        throw new Error("Rendez-vous non trouvé dans la liste locale");
      }

      // Préparer les données pour la mise à jour
      const updateData = {
        date: currentRdv.date,
        heure: currentRdv.heure,
        motif: currentRdv.motif,
        statut: STATUS_MAP_FRONT_TO_DB[newStatus] || newStatus,
        medecin: currentRdv.medecin,
      };

      // Essayer d'abord avec la route secrétaire
      let response = await fetch(
        `http://localhost:5000/api/secretaire/rendezvous/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        }
      );

      // Si la première requête échoue, essayer avec la route standard
      if (!response.ok) {
        response = await fetch(`http://localhost:5000/api/rendezvous/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error ||
            `Erreur ${response.status}: Impossible de mettre à jour le statut`
        );
      }

      // Mettre à jour l'état local en attendant le rafraîchissement complet
      setRendezVous((prev) =>
        prev.map((rdv) => (rdv.id === id ? { ...rdv, statut: newStatus } : rdv))
      ); // On garde la valeur front pour l'affichage local

      // Rafraîchir la liste des rendez-vous pour avoir les données à jour
      await fetchRendezVous();
    } catch (err) {
      console.error("Erreur lors de la mise à jour du statut:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Chargement des rendez-vous...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">{error}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* En-tête avec statistiques */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-gray-900">
              Gestion des Rendez-vous
            </h1>
            <p className="text-sm md:text-lg text-gray-600 mt-1 md:mt-2">
              Planifiez et gérez efficacement vos consultations
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center px-4 py-2 rounded-lg border transition-all duration-200 ${
                showFilters
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtres
              {showFilters ? (
                <ChevronUp className="ml-2 h-4 w-4" />
              ) : (
                <ChevronDown className="ml-2 h-4 w-4" />
              )}
            </button>
            <button
              onClick={() => setIsDialogOpen(true)}
              className="flex items-center justify-center px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow hover:shadow-md"
            >
              <Plus className="mr-2 h-4 w-4 md:h-5 md:w-5" />
              <span className="text-sm md:text-base">Nouveau rendez-vous</span>
            </button>
          </div>
        </div>

        {/* Cartes de statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total RDV",
              value: stats.total,
              icon: CalendarDays,
              color: "blue",
            },
            {
              label: "Confirmés",
              value: stats.confirmés,
              icon: CheckCircle,
              color: "emerald",
            },
            {
              label: "En attente",
              value: stats.enAttente,
              icon: AlertCircle,
              color: "amber",
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-bold text-${stat.color}-600`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`p-2 bg-${stat.color}-100 rounded-lg`}>
                  <stat.icon className={`h-5 w-5 text-${stat.color}-600`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Barre de recherche et filtres */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6"
      >
        <div className="space-y-4">
          {/* Recherche principale */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher par nom, prénom, motif ou médecin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 md:py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Filtres avancés */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Statut
                    </label>
                    <select
                      value={filterStatut}
                      onChange={(e) => setFilterStatut(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="tous">Tous les statuts</option>
                      {Object.entries(STATUT_CONFIG).map(([key, { label }]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Médecin
                    </label>
                    <select
                      value={filterMedecin}
                      onChange={(e) => setFilterMedecin(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="tous">Tous les médecins</option>
                      {medecinsList.map((medecin) => (
                        <option key={medecin.nom} value={medecin.nom}>
                          {medecin.nom}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Onglets de navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
      >
        <div className="flex overflow-x-auto">
          {VIEW_MODES.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setViewMode(tab.id)}
                className={`flex items-center px-4 py-3 md:px-6 md:py-4 font-medium transition-all duration-200 whitespace-nowrap ${
                  viewMode === tab.id
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                    : "text-gray-500 hover:text-blue-600 hover:bg-gray-50"
                }`}
              >
                <Icon className="mr-2 h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Contenu des onglets */}
        <div className="p-4 md:p-6">
          {viewMode === "liste" && (
            <div className="space-y-4">
              {filteredRendezVous.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">
                    Aucun rendez-vous trouvé
                  </p>
                  <p className="text-gray-400">
                    Modifiez vos critères de recherche ou ajoutez un nouveau
                    rendez-vous
                  </p>
                </motion.div>
              ) : (
                <AnimatePresence>
                  {filteredRendezVous.map((rdv) => {
                    const statutConfig =
                      STATUT_CONFIG[rdv.statut] || STATUT_CONFIG["En attente"];
                    const StatutIcon = statutConfig.icon;
                    const medecinColor = getMedecinColor(rdv.medecin);

                    return (
                      <motion.div
                        key={rdv.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-200 overflow-hidden group"
                      >
                        <div className="p-4 md:p-6">
                          <div className="flex flex-col md:flex-row md:items-start gap-4">
                            {/* Avatar patient */}
                            <div
                              className={`flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-${medecinColor}-400 to-${medecinColor}-600 text-white font-semibold text-lg shadow-lg flex-shrink-0`}
                            >
                              {rdv.patientPrenom?.[0] ?? ""}
                              {rdv.patientNom?.[0] ?? ""}
                            </div>

                            <div className="flex-1 min-w-0">
                              {/* Informations patient */}
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                                  {rdv.patientPrenom} {rdv.patientNom}
                                </h3>
                                {rdv.age && (
                                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                    {rdv.age} ans
                                  </span>
                                )}
                              </div>

                              {/* Détails du rendez-vous */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600 mb-3">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-blue-500 flex-shrink-0" />
                                  <span className="font-medium truncate">
                                    {formatDate(rdv.date)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-green-500 flex-shrink-0" />
                                  <span>
                                    {rdv.heure} - {rdv.duree} min
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-purple-500 flex-shrink-0" />
                                  <span className="truncate">
                                    {rdv.medecin}
                                  </span>
                                  {rdv.specialite && (
                                    <span className="text-xs text-gray-400 truncate">
                                      ({rdv.specialite})
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Motif et contact */}
                              <div className="space-y-2">
                                <p className="text-sm">
                                  <span className="font-medium text-gray-700">
                                    Motif:
                                  </span>
                                  <span className="ml-2">{rdv.motif}</span>
                                </p>
                                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-4 w-4 flex-shrink-0" />
                                    <span>{rdv.telephone}</span>
                                  </div>
                                  {rdv.email && (
                                    <div className="flex items-center gap-1">
                                      <Mail className="h-4 w-4 flex-shrink-0" />
                                      <span className="truncate">
                                        {rdv.email}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                {rdv.notes && (
                                  <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mt-3">
                                    <span className="font-medium">Notes:</span>{" "}
                                    {rdv.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Actions et statut */}
                            <div className="flex flex-col md:flex-row items-center gap-3 md:ml-4 mt-4 md:mt-0">
                              <div
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${statutConfig.bg} ${statutConfig.text} ${statutConfig.border}`}
                              >
                                <StatutIcon className="h-4 w-4" />
                                <span className="text-sm font-medium">
                                  {statutConfig.label}
                                </span>
                              </div>

                              {/* Menu actions */}
                              <div className="relative group">
                                <button
                                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                  aria-label="Actions"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                                <div className="absolute right-0 z-10 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                  <div className="py-1">
                                    <button
                                      onClick={() => setSelectedRendezVous(rdv)}
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                      <Eye className="h-4 w-4" />
                                      Voir détails
                                    </button>
                                    <button
                                      onClick={() => {
                                        setEditRendezVous({ ...rdv });
                                        setIsEditDialogOpen(true);
                                      }}
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                      Modifier
                                    </button>
                                    {rdv.statut === "en_attente" && (
                                      <button
                                        onClick={() =>
                                          handleStatusChange(rdv.id, "confirmé")
                                        }
                                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                                      >
                                        <CheckCircle className="h-4 w-4" />
                                        Confirmer
                                      </button>
                                    )}
                                    <button
                                      onClick={() =>
                                        handleDeleteRendezVous(rdv.id)
                                      }
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Supprimer
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          )}

          {viewMode === "agenda" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Vue Agenda
              </h3>
              <p className="text-gray-500">
                Fonctionnalité en cours de développement
              </p>
            </motion.div>
          )}

          {viewMode === "jour" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 mb-4 md:mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Planning du {formatDate(selectedDate)}
                </h3>
                <span className="text-sm text-gray-500">
                  {rendezVousDuJour.length} rendez-vous
                </span>
              </div>

              {rendezVousDuJour.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Aucun rendez-vous prévu pour cette date
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {rendezVousDuJour
                      .sort((a, b) => a.heure.localeCompare(b.heure))
                      .map((rdv) => {
                        const statutConfig =
                          STATUT_CONFIG[rdv.statut] || STATUT_CONFIG.en_attente;
                        return (
                          <motion.div
                            key={rdv.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-100 hover:shadow-md transition-shadow"
                          >
                            <div className="text-center min-w-[80px]">
                              <div className="text-lg font-bold text-gray-900">
                                {rdv.heure}
                              </div>
                              <div className="text-xs text-gray-500">
                                {rdv.duree}min
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-900">
                                  {rdv.patientPrenom} {rdv.patientNom}
                                </h4>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${statutConfig.bg} ${statutConfig.text}`}
                                >
                                  {statutConfig.label}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {rdv.motif}
                              </p>
                              <p className="text-xs text-gray-500">
                                {rdv.medecin}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Modal pour modification rendez-vous */}
      <AnimatePresence>
        {isEditDialogOpen && editRendezVous && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 500 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Modifier le rendez-vous
                  </h2>
                  <button
                    onClick={() => setIsEditDialogOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>
              <EditRendezVousForm
                rendezVous={editRendezVous}
                setRendezVous={setEditRendezVous}
                onClose={() => setIsEditDialogOpen(false)}
                onSubmit={async (updated) => {
                  await handleEditRendezVous(updated);
                  setIsEditDialogOpen(false);
                }}
                isSubmitting={isSubmitting}
                medecinsList={medecinsList}
                motifsSuggeres={motifsSuggeres}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal pour nouveau rendez-vous */}
      <AnimatePresence>
        {isDialogOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 500 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Nouveau rendez-vous
                  </h2>
                  <button
                    onClick={() => setIsDialogOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    disabled={isSubmitting}
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Nouveau formulaire de sélection de patient */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    Sélection du patient
                  </h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                    <Select
                      options={patients.map(p => ({
                        value: p.id,
                        label: `${p.prenom} ${p.nom}`,
                        patient: p
                      }))}
                      value={newRendezVous.patientId ? {
                        value: newRendezVous.patientId,
                        label: `${newRendezVous.patientPrenom} ${newRendezVous.patientNom}`
                      } : null}
                      onChange={selected => {
                        if (selected) {
                          setNewRendezVous(prev => ({
                            ...prev,
                            patientId: selected.value,
                            patientNom: selected.patient.nom,
                            patientPrenom: selected.patient.prenom,
                            telephone: selected.patient.telephone,
                            email: selected.patient.email,
                            age: selected.patient.age || '',
                            numeroSecu: selected.patient.numeroSecu || ''
                          }));
                        } else {
                          setNewRendezVous(prev => ({
                            ...prev,
                            patientId: '',
                            patientNom: '',
                            patientPrenom: '',
                            telephone: '',
                            email: '',
                            age: '',
                            numeroSecu: ''
                          }));
                        }
                      }}
                      placeholder="Rechercher un patient..."
                      noOptionsMessage={() => "Aucun patient trouvé"}
                      isClearable
                      className="react-select-container text-black"
                      classNamePrefix="react-select"
                      isDisabled={isSubmitting}
                      required
                    />
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Phone className="h-5 w-5 text-green-600 " />
                    Contact
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 ">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        name="telephone"
                        value={newRendezVous.telephone}
                        onChange={handleInputChange}
                        placeholder="06 12 34 56 78"
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-black"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={newRendezVous.email}
                        onChange={handleInputChange}
                        placeholder="patient@email.com"
                        className=" text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                </div>

                {/* Rendez-vous */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    Détails du rendez-vous
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date *
                      </label>
                      <input
                        type="date"
                        name="date"
                        value={newRendezVous.date}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split("T")[0]}
                        className="text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Heure *
                      </label>
                      <input
                        type="time"
                        name="heure"
                        value={newRendezVous.heure}
                        onChange={handleInputChange}
                        className="text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Durée
                      </label>
                      <select
                        name="duree"
                        value={newRendezVous.duree}
                        onChange={handleInputChange}
                        className=" text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        disabled={isSubmitting}
                      >
                        {DUREE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Médecin *
                      </label>
                      <Select
                        options={medecinsList.map((m) => ({
                          value: m.id,
                          label: `${m.prenom} ${m.nom} - ${m.specialite}`,
                          medecin: m,
                        }))}
                        value={
                          newRendezVous.medecinId
                            ? {
                                value: newRendezVous.medecinId,
                                label: newRendezVous.medecin
                                  ? newRendezVous.medecin
                                  : "",
                              }
                            : null
                        }
                        onChange={(selected) => {
                          if (selected) {
                            const medecin = medecinsList.find(
                              (m) => m.id === selected.value
                            );
                            setNewRendezVous((prev) => ({
                              ...prev,
                              medecinId: selected.value,
                              medecin: `${medecin.prenom} ${medecin.nom}`,
                              specialite: medecin.specialite || "",
                            }));
                          } else {
                            setNewRendezVous((prev) => ({
                              ...prev,
                              medecinId: "",
                              medecin: "",
                              specialite: "",
                            }));
                          }
                        }}
                        isClearable
                        isDisabled={isSubmitting}
                        placeholder="Sélectionner un médecin..."
                        classNamePrefix="react-select"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Motif de consultation *
                    </label>
                    <input
                      type="text"
                      name="motif"
                      value={newRendezVous.motif}
                      onChange={handleInputChange}
                      placeholder="Ex: Consultation générale, Suivi..."
                      list="motifs-suggeres"
                      className="text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      required
                      disabled={isSubmitting}
                    />
                    <datalist id="motifs-suggeres">
                      {motifsSuggeres.map((motif) => (
                        <option key={motif} value={motif} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes (optionnel)
                    </label>
                    <textarea
                      name="notes"
                      value={newRendezVous.notes}
                      onChange={handleInputChange}
                      placeholder="Notes additionnelles, instructions spéciales..."
                      rows="3"
                      className="text-black w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 px-6 py-4 rounded-b-2xl">
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setIsDialogOpen(false)}
                    className="px-4 py-2 md:px-6 md:py-3 text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={isSubmitting}
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleAddRendezVous}
                    disabled={
                      isSubmitting ||
                      !newRendezVous.patientId ||
                      !newRendezVous.date ||
                      !newRendezVous.heure ||
                      !newRendezVous.medecinId ||
                      !newRendezVous.motif
                    }
                    className="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow hover:shadow-md flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Création...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Créer le rendez-vous
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal détails rendez-vous */}
      <AnimatePresence>
        {selectedRendezVous && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 500 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Détails du rendez-vous
                  </h2>
                  <button
                    onClick={() => setSelectedRendezVous(null)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Patient */}
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-${getMedecinColor(
                        selectedRendezVous.medecin
                      )}-400 to-${getMedecinColor(
                        selectedRendezVous.medecin
                      )}-600 text-white font-bold text-xl`}
                    >
                      {selectedRendezVous.patientPrenom?.[0] ?? ""}
                      {selectedRendezVous.patientNom?.[0] ?? ""}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        {selectedRendezVous.patientPrenom}{" "}
                        {selectedRendezVous.patientNom}
                      </h3>
                      {selectedRendezVous.age && (
                        <p className="text-gray-600">
                          {selectedRendezVous.age} ans
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Informations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Date et heure
                        </label>
                        <p className="text-lg font-bold text-gray-900">
                          {formatDate(selectedRendezVous.date)} à{" "}
                          {selectedRendezVous.heure}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Durée
                        </label>
                        <p className="text-lg font-bold text-gray-900">
                          {selectedRendezVous.duree} minutes
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Médecin
                        </label>
                        <p className="text-lg font-bold text-gray-900">
                          {selectedRendezVous.medecin}
                        </p>
                        {selectedRendezVous.specialite && (
                          <p className="text-sm text-gray-600">
                            {selectedRendezVous.specialite}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Téléphone
                        </label>
                        <p className="text-lg font-bold text-gray-900">
                          {selectedRendezVous.telephone}
                        </p>
                      </div>
                      {selectedRendezVous.email && (
                        <div>
                          <label className="text-sm font-medium text-gray-500">
                            Email
                          </label>
                          <p className="text-lg font-bold text-gray-900">
                            {selectedRendezVous.email}
                          </p>
                        </div>
                      )}
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Statut
                        </label>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const config =
                              STATUT_CONFIG[selectedRendezVous.statut] ||
                              STATUT_CONFIG.en_attente;
                            const Icon = config.icon;
                            return (
                              <span
                                className={`flex items-center gap-2 px-3 py-1 rounded-lg ${config.bg} ${config.text}`}
                              >
                                <Icon className="h-4 w-4" />
                                {config.label}
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Motif de consultation
                    </label>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {selectedRendezVous.motif}
                    </p>
                  </div>

                  {selectedRendezVous.notes && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Notes
                      </label>
                      <p className="text-gray-900 mt-1 bg-gray-50 p-4 rounded-lg">
                        {selectedRendezVous.notes}
                      </p>
                    </div>
                  )}

                  {selectedRendezVous.numeroSecu && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Numéro de sécurité sociale
                      </label>
                      <p className="text-lg font-mono text-gray-900 mt-1">
                        {selectedRendezVous.numeroSecu}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedRendezVous(null)}
                    className="px-4 py-2 md:px-6 md:py-3 text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Fermer
                  </button>
                  <button className="px-4 py-2 md:px-6 md:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Modifier
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
