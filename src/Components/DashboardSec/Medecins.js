import React, { useState, useEffect } from "react";
import {
  FaUserMd,
  FaSearch,
  FaPlus,
  
  FaPhone,
  FaEnvelope,
  
  FaEdit,
  FaTrash,
  FaGraduationCap,
  FaAward,

  FaEye,
  FaChartLine,
  FaUsers,

} from "react-icons/fa";
import {
  MdVerified,

  MdLocalHospital,
  MdPersonAdd,
} from "react-icons/md";
import { toast } from "react-toastify";
import {
  getAllMedecins,
  getMedecinById,
  addMedecin,
  updateMedecin,
  deleteMedecin,
  getMedecinStats,
} from "../../services/medecinService";

const MedecinsElegant = () => {
  // État pour les médecins et les statistiques
  const [medecins, setMedecins] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    actifs: 0,
    nouveaux: 0,
    experienceMoyenne: 0,
    evaluationMoyenne: 0,
    consultationsTotal: 0,
  });

  // État pour le chargement
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpecialite, setFilterSpecialite] = useState("Tous");
  const [filterStatut, setFilterStatut] = useState("Tous");
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentMedecin, setCurrentMedecin] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState("cards"); // 'cards' ou 'table'

  // Form state enrichi
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    specialite: "",
    numeroOrdre: "",
    telephone: "",
    email: "",
    isAdmin: false,
  });

  // Spécialités disponibles
  const specialites = [
    "Tous",
    "Cardiologie",
    "Dermatologie",
    "Pédiatrie",
    "Gynécologie",
    "Généraliste",
    "Neurologie",
    "Orthopédie",
    "Ophtalmologie",
    "ORL",
    "Psychiatrie",
    "Radiologie",
  ];

  

  // Charger les médecins et les statistiques au chargement du composant
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Récupérer les médecins
        const medecinsData = await getAllMedecins();
        setMedecins(medecinsData);

        // Récupérer les statistiques
        const statsData = await getMedecinStats();
        setStats({
          total: statsData.totalMedecins || 0,
          actifs: statsData.medecinActifs || 0,
          nouveaux: statsData.nouveauxMedecins || 0,
          experienceMoyenne: statsData.experienceMoyenne || 0,
          evaluationMoyenne: statsData.evaluationMoyenne || 0,
          consultationsTotal: statsData.totalConsultations || 0,
        });

        setError(null);
      } catch (err) {
        console.error("Erreur lors du chargement des données:", err);
        setError("Erreur lors du chargement des données. Veuillez réessayer.");
        toast.error("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Répartition par spécialités pour le graphique
  const repartitionSpecialites = specialites
    .slice(1)
    .map((spec) => ({
      specialite: spec,
      count: medecins.filter((m) => m.specialite === spec).length,
    }))
    .filter((item) => item.count > 0);

  // Filtrer les médecins
  const filteredMedecins = medecins.filter((medecin) => {
    const matchesSearch =
      `${medecin.prenom} ${medecin.nom}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      medecin.specialite.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medecin.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialite =
      filterSpecialite === "Tous" || medecin.specialite === filterSpecialite;
    const matchesStatut =
      filterStatut === "Tous" || medecin.statut === filterStatut;
    return matchesSearch && matchesSpecialite && matchesStatut;
  });

  // Gérer les changements de formulaire
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: type === "number" ? parseFloat(value) : value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]:
          type === "checkbox"
            ? checked
            : type === "number"
            ? parseFloat(value)
            : value,
      });
    }
  };

  // Gérer les arrays (diplômes, langues, certifications)



  // Ouvrir le modal pour ajouter un médecin
  const handleAddMedecin = () => {
    setFormData({
      nom: "",
      prenom: "",
      specialite: "",
      numeroOrdre: "",
      telephone: "",
      email: "",
      isAdmin: false,
      experience: 0,
      

  
    });
    setIsEditing(false);
    setShowModal(true);
  };

  // Ouvrir le modal pour éditer un médecin
  const handleEditMedecin = async (medecin) => {
    setLoading(true);
    try {
      // Récupérer les données complètes du médecin depuis l'API
      const medecinComplet = await getMedecinById(medecin.id);
      setFormData(medecinComplet);
      setCurrentMedecin(medecinComplet);
      setIsEditing(true);
      setShowModal(true);
    } catch (err) {
      console.error(
        "Erreur lors de la récupération des données du médecin:",
        err
      );
      toast.error("Erreur lors de la récupération des données du médecin");
    } finally {
      setLoading(false);
    }
  };

  // Voir les détails d'un médecin
  const handleViewMedecin = async (medecin) => {
    setLoading(true);
    try {
      // Récupérer les données complètes du médecin depuis l'API
      const medecinComplet = await getMedecinById(medecin.id);
      setCurrentMedecin(medecinComplet);
      setShowDetailModal(true);
    } catch (err) {
      console.error(
        "Erreur lors de la récupération des données du médecin:",
        err
      );
      toast.error("Erreur lors de la récupération des données du médecin");
    } finally {
      setLoading(false);
    }
  };

  // Soumettre le formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        // Mettre à jour un médecin existant
        const updatedMedecin = await updateMedecin(currentMedecin.id, formData);
        setMedecins(
          medecins.map((m) => (m.id === currentMedecin.id ? updatedMedecin : m))
        );
        toast.success("Médecin mis à jour avec succès");
      } else {
        // Ajouter un nouveau médecin
        const newMedecin = await addMedecin(formData);
        setMedecins([...medecins, newMedecin]);
        toast.success("Médecin ajouté avec succès");
      }
      setShowModal(false);

      // Mettre à jour les statistiques
      const statsData = await getMedecinStats();
      setStats({
        total: statsData.totalMedecins || 0,
        actifs: statsData.medecinActifs || 0,
        nouveaux: statsData.nouveauxMedecins || 0,
        experienceMoyenne: statsData.experienceMoyenne || 0,
        evaluationMoyenne: statsData.evaluationMoyenne || 0,
        consultationsTotal: statsData.totalConsultations || 0,
      });
    } catch (err) {
      console.error("Erreur lors de l'enregistrement du médecin:", err);
      toast.error("Erreur lors de l'enregistrement du médecin");
    } finally {
      setLoading(false);
    }
  };




  // Obtenir les initiales pour l'avatar
  const getInitials = (prenom, nom) => {
    return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  };

  // Obtenir la couleur du statut
  const getStatutColor = (statut) => {
    switch (statut) {
      case "actif":
        return "bg-green-100 text-green-800 border-green-200";
      case "congé":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "inactif":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Obtenir le label du statut
  const getStatutLabel = (statut) => {
    switch (statut) {
      case "actif":
        return "Actif";
      case "congé":
        return "En congé";
      case "inactif":
        return "Inactif";
      default:
        return statut;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header Premium */}
      <div className="bg-white shadow-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center space-x-4 mb-6 lg:mb-0">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                <FaUserMd className="text-2xl text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                  Gestion des Médecins
                </h1>
                <p className="text-gray-600 mt-1">
                  Gérez votre équipe médicale avec élégance et efficacité
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("cards")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === "cards"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  disabled={loading}
                >
                  Cartes
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === "table"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  disabled={loading}
                >
                  Tableau
                </button>
              </div>

              <button
                onClick={handleAddMedecin}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2 transform hover:scale-105"
                disabled={loading}
              >
                <FaPlus className="text-sm" />
                <span>Ajouter un médecin</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
            role="alert"
          >
            <strong className="font-bold">Erreur! </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Indicateur de chargement */}
        {loading && (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-blue-500 font-medium">
              Chargement...
            </span>
          </div>
        )}

        {!loading && (
          <>
            {/* Statistiques Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Total Médecins
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.total}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <FaUsers className="text-xl text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Médecins Actifs
                    </p>
                    <p className="text-3xl font-bold text-green-600">
                      {stats.actifs}
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-xl">
                    <MdLocalHospital className="text-xl text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-purple-200 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Nouveaux
                    </p>
                    <p className="text-3xl font-bold text-purple-600">
                      {stats.nouveaux}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <MdPersonAdd className="text-xl text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-orange-200 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Expérience Moy.
                    </p>
                    <p className="text-3xl font-bold text-orange-600">
                      {stats.experienceMoyenne} ans
                    </p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-xl">
                    <FaGraduationCap className="text-xl text-orange-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-indigo-200 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Consultations
                    </p>
                    <p className="text-3xl font-bold text-indigo-600">
                      {stats.consultationsTotal}
                    </p>
                  </div>
                  <div className="p-3 bg-indigo-100 rounded-xl">
                    <FaChartLine className="text-xl text-indigo-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Filtres et recherche avancée */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaSearch className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Rechercher un médecin..."
                    className="pl-10 w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Affichage en cartes */}
            {viewMode === "cards" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMedecins.map((medecin) => (
                  <div
                    key={medecin.id}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:border-blue-200"
                  >
                    <div className="relative">
                      <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                        {medecin.photo ? (
                          <img
                            src={medecin.photo}
                            alt={`${medecin.prenom} ${medecin.nom}`}
                            className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-md"
                          />
                        ) : (
                          <div className="h-24 w-24 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-white text-3xl font-bold">
                            {getInitials(medecin.prenom, medecin.nom)}
                          </div>
                        )}
                      </div>

                      <div className="absolute top-4 right-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatutColor(
                            medecin.statut
                          )}`}
                        >
                          {getStatutLabel(medecin.statut)}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {medecin.prenom} {medecin.nom} 
                          {medecin.isAdmin && (
                            <MdVerified className="inline ml-1 text-blue-500" />
                          )}
                        </h3>

                      </div>

                      <div className="flex items-center text-blue-600 mb-3">
                        <FaUserMd className="mr-2" />
                        <span className="font-medium">
                          {medecin.specialite}
                        </span>
                      </div>

                      <div className="flex items-center text-gray-600 mb-3">
                        <FaAward className="mr-2" />
                        <span>{medecin.experience} ans d'expérience</span>
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleViewMedecin(medecin)}
                          className="text-blue-600 hover:text-blue-800 flex items-center text-sm font-medium"
                          disabled={loading}
                        >
                          <FaEye className="mr-1" /> Détails
                        </button>

                        <div className="flex space-x-2">

                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Affichage en tableau */}
            {viewMode === "table" && (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Médecin
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Spécialité
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Expérience
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Statut
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Contact
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredMedecins.map((medecin) => (
                        <tr
                          key={medecin.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                                {getInitials(medecin.prenom, medecin.nom)}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {medecin.prenom} {medecin.nom}
                                  {medecin.isAdmin && (
                                    <MdVerified className="inline ml-1 text-blue-500" />
                                  )}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {medecin.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 font-medium">
                              {medecin.specialite}
                            </div>
                            <div className="text-sm text-gray-500">
                              {medecin.numeroOrdre}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <FaAward className="text-blue-500 mr-2" />
                              <span className="text-sm text-gray-900 font-medium">
                                {medecin.experience} ans
                              </span>
                            </div>
                            <div className="text-sm text-gray-500">
                              {medecin.consultationsTotal || 0} consultations
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatutColor(
                                medecin.statut
                              )}`}
                            >
                              {getStatutLabel(medecin.statut)}
                            </span>
                            <div className="text-xs text-gray-500 mt-1">
                              Dern. connexion:{" "}
                              {medecin.derniereConnexion
                                ? new Date(
                                    medecin.derniereConnexion
                                  ).toLocaleDateString()
                                : "N/A"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex flex-col space-y-1">
                              <a
                                href={`tel:${medecin.telephone}`}
                                className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                              >
                                <FaPhone className="mr-1" /> {medecin.telephone}
                              </a>
                              <a
                                href={`mailto:${medecin.email}`}
                                className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                              >
                                <FaEnvelope className="mr-1" /> Email
                              </a>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleViewMedecin(medecin)}
                                className="text-blue-600 hover:text-blue-900"
                                title="Voir détails"
                              >
                                <FaEye />
                              </button>
                              <button
                                onClick={() => handleEditMedecin(medecin)}
                                className="text-indigo-600 hover:text-indigo-900"
                                title="Modifier"
                              >
                                <FaEdit />
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Modal d'ajout/édition */}
            {showModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-2xl font-bold text-gray-900">
                        {isEditing
                          ? "Modifier le médecin"
                          : "Ajouter un nouveau médecin"}
                      </h2>
                      <button
                        onClick={() => setShowModal(false)}
                        className="text-gray-400 hover:text-gray-500"
                      >
                        <span className="sr-only">Fermer</span>
                        <svg
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Prénom *
                          </label>
                          <input
                            type="text"
                            name="prenom"
                            value={formData.prenom}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nom *
                          </label>
                          <input
                            type="text"
                            name="nom"
                            value={formData.nom}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Spécialité *
                          </label>
                          <select
                            name="specialite"
                            value={formData.specialite}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          >
                            <option value="">
                              Sélectionner une spécialité
                            </option>
                            {specialites
                              .filter((s) => s !== "Tous")
                              .map((spec) => (
                                <option
                                  key={spec}
                                  value={spec}
                                  className="text-black"
                                >
                                  {spec}
                                </option>
                              ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            N° Ordre *
                          </label>
                          <input
                            type="text"
                            name="numeroOrdre"
                            value={formData.numeroOrdre}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Téléphone *
                          </label>
                          <input
                            type="tel"
                            name="telephone"
                            value={formData.telephone}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email *
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-black"
                            required
                          />
                        </div>

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            name="isAdmin"
                            checked={formData.isAdmin}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label className="ml-2 block text-sm text-gray-700">
                            Accès administrateur
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setShowModal(false)}
                          className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-md"
                        >
                          {isEditing ? "Mettre à jour" : "Ajouter le médecin"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* Modal de détails */}
            {showDetailModal && currentMedecin && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-bold text-gray-900">
                        Détails du médecin
                      </h2>
                      <button
                        onClick={() => setShowDetailModal(false)}
                        className="text-gray-400 hover:text-gray-500"
                      >
                        <span className="sr-only">Fermer</span>
                        <svg
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="md:col-span-1">
                        <div className="flex flex-col items-center">
                          <div className="h-40 w-40 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center mb-4">
                            <span className="text-5xl font-bold text-blue-600">
                              {getInitials(
                                currentMedecin.prenom,
                                currentMedecin.nom
                              )}
                            </span>
                          </div>

                          <h3 className="text-xl font-bold text-center text-gray-900 mb-1">
                            {currentMedecin.prenom} {currentMedecin.nom}
                            {currentMedecin.isAdmin && (
                              <MdVerified className="inline ml-1 text-blue-500" />
                            )}
                          </h3>

                          <div className="text-blue-600 font-medium text-center mb-4">
                            {currentMedecin.specialite}
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">
                              Informations professionnelles
                            </h4>
                            <div className="bg-gray-100 rounded-lg p-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-gray-600">
                                    Spécialité
                                  </p>
                                  <p className="font-medium text-black ">
                                    {currentMedecin.specialite}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    Numéro d'ordre
                                  </p>
                                  <p className="font-medium text-black">
                                    {currentMedecin.numeroOrdre}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">
                              Coordonnées
                            </h4>
                            <div className="bg-gray-100 rounded-lg p-4">
                              <div className="space-y-2">
                                <div className="flex items-center">
                                  <FaPhone className="mr-2 text-blue-500" />
                                  <span className="text-black">{currentMedecin.telephone}</span>
                                </div>
                                <div className="flex items-center">
                                  <FaEnvelope className="mr-2 text-blue-500" />
                                  <span className="text-black">{currentMedecin.email}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">
                              Statut
                            </h4>
                            <div className="flex items-center">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatutColor(
                                  currentMedecin.statut
                                )}`}
                              >
                                {getStatutLabel(currentMedecin.statut)}
                              </span>
                              {currentMedecin.isAdmin && (
                                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                  Administrateur
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4 pt-6 mt-6 border-t border-gray-200">
                      <button
                        onClick={() => {
                          setShowDetailModal(false);
                          handleEditMedecin(currentMedecin);
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-md"
                      >
                        Modifier le profil
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MedecinsElegant;
