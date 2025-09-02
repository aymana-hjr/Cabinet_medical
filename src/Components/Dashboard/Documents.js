import React, { useState, useEffect } from "react";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  Search,
  Filter,
  Plus,
  FolderOpen,
  
  User,

  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import OrdonnanceForm from './OrdonnanceForm';
import { generateOrdonnancePDF } from './generateOrdonnancePDF';



const Documents = () => {
// 2. Ajouter la fonction de gestion du PDF
const handleOrdonnancePDF = async ({ patientId, medicaments }) => {
  try {
    // 1. Récupérer le token d'authentification
    const token = localStorage.getItem('token') || localStorage.getItem('authToken'); // Utiliser le token stocké
    
    // 2. Récupérer les détails du patient avec l'en-tête d'autorisation
    const patientResponse = await fetch(`http://localhost:5000/api/patients/${patientId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!patientResponse.ok) {
      const errorData = await patientResponse.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur HTTP: ${patientResponse.status}`);
    }
    
    const patient = await patientResponse.json();
    
    // 3. Vérification des données
    if (!patient || !patient.prenom || !patient.nom) {
      throw new Error("Données patient incomplètes");
    }

    // 4. Récupérer les informations du médecin connecté
    let medecin = null;
    try {
      // Récupérer l'utilisateur connecté
      const userResponse = await fetch('http://localhost:5000/api/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (userResponse.ok) {
        const userData = await userResponse.json();
        const userId = userData.user.id;
        
        // Si l'utilisateur est un médecin, récupérer ses informations complètes
        if (userData.user.acteur === 'medecin') {
          const medecinResponse = await fetch(`http://localhost:5000/api/medecins/${userId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (medecinResponse.ok) {
            medecin = await medecinResponse.json();
          }
        }
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des informations du médecin:", error);
      // Continuer sans les informations du médecin
    }

    // 5. Charger le logo
    let logoBytes = null;
    try {
      // Utiliser le chemin correct vers le logo dans le dossier uploads/logo
      const logoResponse = await fetch('http://localhost:5000/uploads/logo/logo.png');
      console.log('Statut de la réponse du logo:', logoResponse.status);
      
      if (logoResponse.ok) {
        const logoBlob = await logoResponse.blob();
        logoBytes = await logoBlob.arrayBuffer();
        console.log('Logo chargé avec succès, taille:', logoBytes.byteLength);
      } else {
        console.error('Impossible de charger le logo, statut:', logoResponse.status);
      }
    } catch (error) {
      console.error("Erreur lors du chargement du logo:", error);
      // Continuer sans logo
    }

    // 6. Générer le PDF
    const pdfBytes = await generateOrdonnancePDF({
      patient: {
        prenom: patient.prenom,
        nom: patient.nom,
        date_naissance: patient.dateNaissance || new Date().toISOString()
      },
      medicaments,
      medecin,
      logoBytes
    });

    // 5. Créer et télécharger le PDF
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Ordonnance-${patient.nom}-${new Date().toISOString().slice(0,10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // 6. Enregistrer dans la base de données (upload du PDF)
const nomFichier = `Ordonnance-${patient.nom}-${new Date().toISOString().slice(0,10)}.pdf`;
const formData = new FormData();
formData.append('patient_id', patientId);
formData.append('nom_document', nomFichier);
formData.append('type_document', 'ordonnance');
formData.append('source', 'Médecin'); // Ajout de la source explicite
formData.append('fichier_document', new Blob([pdfBytes], { type: 'application/pdf' }), nomFichier);
formData.append('medicaments', JSON.stringify(medicaments));
const saveResponse = await fetch('http://localhost:5000/api/documents', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    // NE PAS METTRE 'Content-Type': 'multipart/form-data', c'est géré automatiquement
  },
  body: formData
});

if (!saveResponse.ok) {
  const errorData = await saveResponse.json().catch(() => ({}));
  console.error("Échec enregistrement:", errorData.message || "Erreur inconnue");
}
    
    if (!saveResponse.ok) {
      const errorData = await saveResponse.json().catch(() => ({}));
      console.error("Échec enregistrement:", errorData.message || "Erreur inconnue");
    }

  } catch (error) {
    console.error("Erreur génération PDF:", error);
    throw error;
  }
};

  const [documents, setDocuments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showOrdonnanceModal, setShowOrdonnanceModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    patient_id: "",
    nom_document: "",
    type_document: "ordonnance",
    fichier: null,
  });
  const [uploading, setUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  // Récupération des patients
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/patients/simple");
        const data = await response.json();
        // S'assurer que data est un tableau
        setPatients(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Erreur lors de la récupération des patients:", error);
        setPatients([]);
      }
    };
    fetchPatients();
  }, []);

  // Récupération des documents
  useEffect(() => {
    const fetchDocuments = async () => {
      setIsLoading(true);
      try {
        let url = "http://localhost:5000/api/documents";
        if (selectedPatient) {
          url = `http://localhost:5000/api/documents/patient/${selectedPatient}`;
        }
        const response = await fetch(url);
        const data = await response.json();
        // S'assurer que data est un tableau
        setDocuments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Erreur lors de la récupération des documents:", error);
        setDocuments([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocuments();
  }, [selectedPatient]);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (
      !uploadData.patient_id ||
      !uploadData.nom_document ||
      !uploadData.fichier
    ) {
      alert("Veuillez remplir tous les champs et sélectionner un fichier.");
      return;
    }

    // Validation du type de document
    const typesAutorises = [
      "ordonnance",
      "analyse",
      "imagerie",
      "facture",
      "autre",
    ];
    if (!typesAutorises.includes(uploadData.type_document)) {
      alert(
        `Type de document invalide. Types autorisés: ${typesAutorises.join(
          ", "
        )}`
      );
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("patient_id", uploadData.patient_id);
    formData.append("nom_document", uploadData.nom_document);
    formData.append("type_document", uploadData.type_document);
    formData.append("fichier_document", uploadData.fichier);

    try {
      const response = await fetch("http://localhost:5000/api/documents", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        setDocuments((prev) => [
          {
            id: result.documentId,
            patient_id: uploadData.patient_id,
            nom_document: uploadData.nom_document,
            type_document: uploadData.type_document,
            date_upload: new Date().toISOString(),
            taille_fichier_ko: Math.round(uploadData.fichier.size / 1024),
            source: "Médecin",
          },
          ...prev,
        ]);

        setUploadData({
          patient_id: "",
          nom_document: "",
          type_document: "ordonnance",
          fichier: null,
        });
        setShowUploadModal(false);
      } else {
        const error = await response.json();
        alert(error.message || "Erreur lors de l'upload");
      }
    } catch (error) {
      console.error("Erreur upload:", error);
      alert("Erreur lors de l'upload du document");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce document ?"))
      return;

    try {
      const response = await fetch(`http://localhost:5000/api/documents/${documentId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
      } else {
        alert("Erreur lors de la suppression");
      }
    } catch (error) {
      console.error("Erreur suppression:", error);
      alert("Erreur lors de la suppression du document");
    }
  };

  const handleDownload = (doc) => {
    // Utiliser la nouvelle route API pour le téléchargement
    const link = document.createElement("a");
    link.href = `http://localhost:5000/api/documents/download/${doc.id}`;
    link.download = doc.nom_document;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewPDF = (doc) => {
    setSelectedDocument(doc);
    setShowPreview(true);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "ordonnance":
        return <FileText className="w-5 h-5 text-emerald-600" />;
      case "analyse":
        return <FileText className="w-5 h-5 text-violet-600" />;
      case "imagerie":
        return <FileText className="w-5 h-5 text-orange-600" />;
      case "facture":
        return <FileText className="w-5 h-5 text-red-600" />;
      case "autre":
        return <FileText className="w-5 h-5 text-blue-600" />;
      default:
        return <FileText className="w-5 h-5 text-slate-500" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "ordonnance":
        return "bg-emerald-50 text-emerald-800 border border-emerald-200";
      case "analyse":
        return "bg-violet-50 text-violet-800 border border-violet-200";
      case "imagerie":
        return "bg-orange-50 text-orange-800 border border-orange-200";
      case "facture":
        return "bg-red-50 text-red-800 border border-red-200";
      case "autre":
        return "bg-blue-50 text-blue-800 border border-blue-200";
      default:
        return "bg-slate-50 text-slate-800 border border-slate-200";
    }
  };

  const formatFileSize = (size) => {
    if (size < 1024) return `${size} KB`;
    return `${(size / 1024).toFixed(1)} MB`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredDocuments = Array.isArray(documents)
    ? documents.filter((doc) => {
        const matchesSearch =
          doc.nom_document.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.type_document.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
    : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
          <p className="text-slate-700 font-medium text-lg">
            Chargement des documents...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <FolderOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 leading-tight">
                Documents Médicaux
              </h1>
              <p className="text-slate-600 font-medium text-lg mt-1">
                Gestion centralisée des documents patients
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowOrdonnanceModal(true)}
            className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold ml-4"
          >
            <FileText className="w-5 h-5" />
            <span>Ordonnance</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
          >
            <Plus className="w-5 h-5" />
            <span>Nouveau Document</span>
          </motion.button>
        </div>

        {/* Filtres et recherche */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher un document..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm text-slate-900 font-medium placeholder-slate-500"
            />
          </div>
          <div className="relative">
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-10 bg-white/80 backdrop-blur-sm text-slate-900 font-medium"
            >
              <option value="">Tous les patients</option>
              {Array.isArray(patients) &&
                patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.prenom} {patient.nom}
                  </option>
                ))}
            </select>
            <User className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
          </div>
          <div className="flex items-center space-x-3 px-4 py-3 bg-white/60 backdrop-blur-sm rounded-xl border border-slate-200">
            <Filter className="w-5 h-5 text-slate-500" />
            <span className="text-slate-700 font-medium">Filtres avancés</span>
          </div>
        </div>
      </div>

      {/* Liste des documents */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50">
          <h2 className="text-xl font-bold text-slate-900">
            Documents ({filteredDocuments.length})
          </h2>
          <p className="text-slate-600 font-medium mt-1">
            Gérez vos documents médicaux en toute sécurité
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Taille
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/50 divide-y divide-slate-100">
              {filteredDocuments.length > 0 ? (
                filteredDocuments.map((document) => (
                  <motion.tr
                    key={document.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-blue-50/50 transition-all duration-200 group"
                  >
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-blue-100 transition-colors duration-200">
                          {getTypeIcon(document.type_document)}
                        </div>
                        <div>
                          <div className="text-base font-bold text-slate-900 leading-tight">
                            {document.nom_document}
                          </div>
                          <div className="text-sm text-slate-600 font-medium mt-1">
                            Source: {document.source}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center border-2 border-blue-200">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="text-base font-semibold text-slate-900">
                          {document.patient_prenom} {document.patient_nom}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-bold ${getTypeColor(
                          document.type_document
                        )}`}
                      >
                        {document.type_document}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-base font-semibold text-slate-900">
                      {formatFileSize(document.taille_fichier_ko)}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-slate-600">
                      {formatDate(document.date_upload)}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1, y: -2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleViewPDF(document)}
                          className="p-2.5 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                          title="Voir PDF"
                        >
                          <Eye className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1, y: -2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDownload(document)}
                          className="p-2.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                          title="Télécharger"
                        >
                          <Download className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1, y: -2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteDocument(document.id)}
                          className="p-2.5 text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                          title="Supprimer"
                        >
                          <Trash2 className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="p-4 bg-slate-100 rounded-full">
                        <FileText className="w-12 h-12 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-slate-600 font-semibold text-lg">
                          Aucun document trouvé
                        </p>
                        <p className="text-slate-500 font-medium mt-1">
                          Commencez par ajouter votre premier document
                        </p>
                      </div>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="text-blue-600 hover:text-blue-700 font-bold text-lg transition-colors duration-200"
                      >
                        Ajouter un document
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ordonnance Upload */}
      <AnimatePresence>
  {showOrdonnanceModal && (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 border border-slate-200"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-100 rounded-lg">
              <FileText className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Nouvelle Ordonnance</h3>
          </div>
          <button onClick={() => setShowOrdonnanceModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <OrdonnanceForm patients={patients} onClose={() => setShowOrdonnanceModal(false)} onPDFGenerated={handleOrdonnancePDF} />
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>

      {/* Modal Upload */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 border border-slate-200"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Upload className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Nouveau Document
                  </h3>
                </div>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleFileUpload} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Patient
                  </label>
                  <select
                    value={uploadData.patient_id}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        patient_id: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                    required
                  >
                    <option value="">Sélectionner un patient</option>
                    {Array.isArray(patients) &&
                      patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.prenom} {patient.nom}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Nom du document
                  </label>
                  <input
                    type="text"
                    value={uploadData.nom_document}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        nom_document: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                    placeholder="Ex: Ordonnance du 15/01/2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Type de document
                  </label>
                  <select
                    value={uploadData.type_document}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        type_document: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                  >
                    <option value="ordonnance">Ordonnance</option>
                    <option value="analyse">Analyse</option>
                    <option value="imagerie">Imagerie</option>
                    <option value="facture">Facture</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Fichier
                  </label>
                  <input
                    type="file"
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        fichier: e.target.files[0],
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    accept=".pdf,.jpg,.jpeg,.png"
                    required
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200 font-semibold"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>Upload...</span>
                      </div>
                    ) : (
                      "Uploader"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Preview PDF */}
      <AnimatePresence>
        {showPreview && selectedDocument && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full h-5/6 flex flex-col border border-slate-200"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Eye className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {selectedDocument.nom_document}
                    </h3>
                    <p className="text-slate-600 font-medium">
                      {selectedDocument.patient_prenom}{" "}
                      {selectedDocument.patient_nom}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
                >
                  <X className="w-6 h-6 text-slate-500" />
                </button>
              </div>
              <div className="flex-1 p-6">
                <iframe
                  src={`http://localhost:5000/api/documents/download/${selectedDocument.id}`}
                  className="w-full h-full rounded-lg border border-slate-200"
                  title="Aperçu du document"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Documents;
