import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Plus, 
  Calendar, 
  User, 
  Target, 
  Stethoscope, 
  Pill, 
  TestTube, 
  Paperclip, 
  Edit3, 
  X, 
  Save, 
  Download,
  Trash2,
  LoaderCircle,
  AlertTriangle,
  UserCheck
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api/dossiers-medicaux';
const API_MEDECINS = 'http://localhost:5000/api/medecins';

const DossierMedical = () => {
  // États du composant
  const [dossiers, setDossiers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDossiers, setFilteredDossiers] = useState([]);
  const [userName, setUserName] = useState('');
  const [patientId, setPatientId] = useState(null);
  const [medecins, setMedecins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    dateConsultation: '',
    nomMedecin: '',
    medecinId: '',
    motif: '',
    diagnostic: '',
    ordonnance: '',
    examensComplementaires: '',
    piecesJointes: [],
    piecesJointesExistantes: []
  });

  // Récupérer la liste des médecins
  useEffect(() => {
    fetch(API_MEDECINS)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setMedecins(data);
        else setMedecins([]);
      })
      .catch(() => setMedecins([]));
  }, []);

  // Initialisation des données au chargement du composant
  useEffect(() => {
    // Récupération du nom d'utilisateur et de l'id patient depuis localStorage
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        setUserName(userData.nom || userData.name || 'Utilisateur');
        setPatientId(userData.id || userData.patient_id);
      } catch (error) {
        setUserName(user);
      }
    } else {
      setUserName('Patient Connecté');
    }
  }, []);

  // Charger les dossiers du backend
  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    fetch(`${API_URL}/patient/${patientId}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setDossiers(data);
          setFilteredDossiers(data);
        } else {
          setDossiers([]);
          setFilteredDossiers([]);
        }
      })
      .catch(() => {
        setDossiers([]);
        setFilteredDossiers([]);
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  // Recherche côté backend
  useEffect(() => {
    if (!patientId) return;
    if (searchTerm.trim() === '') {
      // Si la recherche est vide, recharge tous les dossiers
      fetch(`${API_URL}/patient/${patientId}`)
        .then(res => res.json())
        .then(data => {
          setFilteredDossiers(Array.isArray(data) ? data : []);
        });
    } else {
      // Sinon, appelle l'API de recherche
      fetch(`${API_URL}/search/${patientId}?q=${encodeURIComponent(searchTerm)}`)
        .then(res => res.json())
        .then(data => {
          setFilteredDossiers(Array.isArray(data) ? data : []);
        });
    }
  }, [searchTerm, patientId]);

  // Gestion du formulaire d'ajout
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Si on change le select du médecin, on met aussi le nom du médecin pour affichage
    if (name === 'medecinId') {
      const med = medecins.find(m => m.id.toString() === value);
      setFormData(prev => ({
        ...prev,
        medecinId: value,
        nomMedecin: med ? med.nom + ' ' + med.prenom : ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFileUpload = (e) => {
    setFormData(prev => ({
      ...prev,
      piecesJointes: Array.from(e.target.files)
    }));
  };

  // Mapping des champs frontend -> backend
  const mapFormDataToBackend = (form) => ({
    patient_id: patientId,
    medecin_id: form.medecinId || null,
    rendezvous_id: null,
    date_consultation: form.dateConsultation,
    motif: form.motif,
    diagnostic: form.diagnostic,
    ordonnance: form.ordonnance,
    examens_complementaires: form.examensComplementaires,
    documents: JSON.stringify(form.piecesJointes),
    nomMedecin: form.nomMedecin
  });

  // Mapping backend -> frontend pour affichage
  const mapBackendToFrontend = (dossier) => ({
    id: dossier.id,
    dateConsultation: dossier.date_consultation,
    nomMedecin: dossier.medecin_nom && dossier.medecin_prenom
      ? `${dossier.medecin_nom} ${dossier.medecin_prenom} (${dossier.medecin_specialite || ''})`
      : '',
    medecinId: dossier.medecin_id,
    motif: dossier.motif,
    diagnostic: dossier.diagnostic,
    ordonnance: dossier.ordonnance,
    examensComplementaires: dossier.examens_complementaires,
    piecesJointes: dossier.documents ? JSON.parse(dossier.documents) : []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.dateConsultation || !formData.medecinId || !formData.motif) {
      alert('Veuillez remplir les champs obligatoires (Date, Médecin, Motif)');
      return;
    }
    try {
      const data = new FormData();
      data.append('patient_id', patientId);
      data.append('medecin_id', formData.medecinId);
      if (formData.rendezvousId) {
        data.append('rendezvous_id', formData.rendezvousId);
      }
      data.append('date_consultation', formData.dateConsultation);
      data.append('motif', formData.motif);
      data.append('diagnostic', formData.diagnostic);
      data.append('ordonnance', formData.ordonnance);
      data.append('examens_complementaires', formData.examensComplementaires);
      if (formData.id) {
        data.append('piecesJointesExistantes', JSON.stringify(formData.piecesJointesExistantes));
      }
      for (let file of formData.piecesJointes) {
        data.append('piecesJointes', file);
      }

      const url = formData.id
        ? `${API_URL}/${formData.id}`
        : API_URL;

      const method = formData.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: data
      });
      if (!res.ok) {
        const errMsg = await res.text();
        throw new Error('Erreur lors de l\'ajout : ' + errMsg);
      }
      // Recharge la liste après ajout
      fetch(`${API_URL}/patient/${patientId}`)
        .then(res => res.json())
        .then(data => {
          setDossiers(data);
          setFilteredDossiers(data);
        });
      setFormData({
        dateConsultation: '',
        nomMedecin: '',
        medecinId: '',
        motif: '',
        diagnostic: '',
        ordonnance: '',
        examensComplementaires: '',
        piecesJointes: [],
        piecesJointesExistantes: []
      });
      setShowModal(false);
    } catch (err) {
      alert(err.message || 'Erreur lors de l\'ajout du dossier.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleEditDossier = (dossier) => {
    const mappedDossier = mapBackendToFrontend(dossier);
    setFormData({
      id: mappedDossier.id,
      dateConsultation: mappedDossier.dateConsultation,
      nomMedecin: mappedDossier.nomMedecin,
      medecinId: mappedDossier.medecinId || '',
      motif: mappedDossier.motif,
      diagnostic: mappedDossier.diagnostic,
      ordonnance: mappedDossier.ordonnance,
      examensComplementaires: mappedDossier.examensComplementaires,
      piecesJointes: [],
      piecesJointesExistantes: mappedDossier.piecesJointes || []
    });
    setShowModal(true);
  };

  const handleRemoveExistingFile = (indexToRemove) => {
    setFormData(prev => {
      const updatedFiles = prev.piecesJointesExistantes.filter((_, index) => index !== indexToRemove);
      return {
        ...prev,
        piecesJointesExistantes: updatedFiles
      };
    });
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return '📄';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return '🖼️';
    return '📎';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header avec gradient médical */}
        <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-purple-600/90"></div>
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-4 left-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
            <div className="absolute bottom-4 right-4 w-24 h-24 bg-white/5 rounded-full blur-lg"></div>
          </div>
          
          <div className="relative z-10 flex justify-between items-start">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white drop-shadow-sm">Dossier Médical</h1>
                  <p className="text-blue-100 text-lg font-medium">Gestion complète de vos consultations</p>
                </div>
              </div>
              <p className="text-blue-100/80 text-sm max-w-md">
                Consultez et gérez facilement tous vos dossiers médicaux et historiques de consultations.
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 bg-white/20 rounded-2xl px-4 py-3 backdrop-blur-sm">
                <UserCheck className="h-6 w-6 text-white" />
                <span className="text-white font-medium">{userName}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Contrôles de recherche et ajout */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/50 dark:border-slate-700/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par médecin, date ou motif..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
            />
          </div>
          
          <button
            onClick={() => setShowModal(true)}
            className="group flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
          >
            <Plus className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90" />
            Ajouter un dossier médical
          </button>
        </div>

        {/* Liste des dossiers */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="relative">
              <LoaderCircle className="h-16 w-16 animate-spin text-blue-500" />
              <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full bg-blue-500/20"></div>
            </div>
            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">Chargement de vos dossiers...</p>
          </div>
        ) : Array.isArray(filteredDossiers) && filteredDossiers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            <div className="p-6 bg-gradient-to-br from-slate-100 to-blue-100 dark:from-slate-700 dark:to-slate-600 rounded-3xl">
              <FileText className="h-20 w-20 text-slate-400 dark:text-slate-300" />
            </div>
            <div className="text-center space-y-3">
              <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Aucun dossier médical trouvé</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md">
                {searchTerm ? 'Aucun dossier ne correspond à votre recherche.' : 'Commencez par ajouter votre premier dossier médical.'}
              </p>
            </div>
            {!searchTerm && (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
              >
                <Plus className="h-5 w-5" />
                Créer votre premier dossier
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.isArray(filteredDossiers) && filteredDossiers.map((dossier, index) => {
              const d = mapBackendToFrontend(dossier);
              return (
                <div 
                  key={d.id} 
                  className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1 animate-in slide-in-from-bottom duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Header de la carte */}
                  <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600 rounded-t-2xl">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                          <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 dark:text-white truncate">
                            {d.nomMedecin || 'Médecin non spécifié'}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(d.dateConsultation)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleEditDossier(dossier)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95 opacity-0 group-hover:opacity-100"
                        title="Modifier"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Contenu de la carte */}
                  <div className="p-6 space-y-4">
                    {/* Motif */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-emerald-500" />
                        <h4 className="font-semibold text-slate-700 dark:text-slate-300">Motif de consultation</h4>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed pl-6">
                        {d.motif || 'Non spécifié'}
                      </p>
                    </div>

                    {/* Diagnostic */}
                    {d.diagnostic && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Stethoscope className="h-4 w-4 text-blue-500" />
                          <h4 className="font-semibold text-slate-700 dark:text-slate-300">Diagnostic</h4>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed pl-6">
                          {d.diagnostic}
                        </p>
                      </div>
                    )}

                    {/* Ordonnance */}
                    {d.ordonnance && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Pill className="h-4 w-4 text-rose-500" />
                          <h4 className="font-semibold text-slate-700 dark:text-slate-300">Ordonnance</h4>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed pl-6">
                          {d.ordonnance}
                        </p>
                      </div>
                    )}

                    {/* Examens complémentaires */}
                    {d.examensComplementaires && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <TestTube className="h-4 w-4 text-purple-500" />
                          <h4 className="font-semibold text-slate-700 dark:text-slate-300">Examens complémentaires</h4>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed pl-6">
                          {d.examensComplementaires}
                        </p>
                      </div>
                    )}

                    {/* Pièces jointes */}
                    {d.piecesJointes && d.piecesJointes.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Paperclip className="h-4 w-4 text-amber-500" />
                          <h4 className="font-semibold text-slate-700 dark:text-slate-300">Pièces jointes</h4>
                        </div>
                        <div className="flex flex-wrap gap-2 pl-6">
                          {d.piecesJointes.map((fichier, index) => (
                            <a
                              key={index}
                              href={`http://localhost:5000/uploads/${encodeURIComponent(fichier)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-all duration-200 text-sm font-medium hover:scale-105 active:scale-95"
                            >
                              <span className="text-base">{getFileIcon(fichier)}</span>
                              <span className="truncate max-w-[120px]">{fichier}</span>
                              <Download className="h-3 w-3 opacity-60" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modale de formulaire */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-slate-200/50 dark:border-slate-700/50 animate-in zoom-in-95 duration-300">
              {/* Header de la modale */}
              <header className="p-6 border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-t-3xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-200 bg-clip-text text-transparent">
                      {formData.id ? 'Modifier le dossier médical' : 'Nouveau dossier médical'}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Renseignez les informations de consultation
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowModal(false)}
                    className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-slate-600/80 transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                  >
                    <X className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                  </button>
                </div>
              </header>

              {/* Contenu du formulaire */}
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-8 space-y-6 overflow-y-auto flex-1 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700">
                  {/* Première ligne : Date et Médecin */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="dateConsultation" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Date de consultation *
                      </label>
                      <input
                        type="date"
                        id="dateConsultation"
                        name="dateConsultation"
                        value={formData.dateConsultation}
                        onChange={handleInputChange}
                        required
                        className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label htmlFor="medecinId" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Médecin *
                      </label>
                      <select
                        id="medecinId"
                        name="medecinId"
                        value={formData.medecinId}
                        onChange={handleInputChange}
                        required
                        className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                      >
                        <option value="">Sélectionner un médecin</option>
                        {medecins.map(med => (
                          <option key={med.id} value={med.id}>
                            {med.nom} {med.prenom} ({med.specialite})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Motif */}
                  <div className="space-y-2">
                    <label htmlFor="motif" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Motif de consultation *
                    </label>
                    <textarea
                      id="motif"
                      name="motif"
                      value={formData.motif}
                      onChange={handleInputChange}
                      placeholder="Décrivez le motif de la consultation..."
                      rows="3"
                      required
                      className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md resize-none"
                    />
                  </div>

                  {/* Diagnostic */}
                  <div className="space-y-2">
                    <label htmlFor="diagnostic" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Diagnostic
                    </label>
                    <textarea
                      id="diagnostic"
                      name="diagnostic"
                      value={formData.diagnostic}
                      onChange={handleInputChange}
                      placeholder="Diagnostic établi par le médecin..."
                      rows="3"
                      className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md resize-none"
                    />
                  </div>

                  {/* Ordonnance */}
                  <div className="space-y-2">
                    <label htmlFor="ordonnance" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Ordonnance
                    </label>
                    <textarea
                      id="ordonnance"
                      name="ordonnance"
                      value={formData.ordonnance}
                      onChange={handleInputChange}
                      placeholder="Médicaments prescrits et posologie..."
                      rows="3"
                      className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md resize-none"
                    />
                  </div>

                  {/* Examens complémentaires */}
                  <div className="space-y-2">
                    <label htmlFor="examensComplementaires" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Examens complémentaires
                    </label>
                    <textarea
                      id="examensComplementaires"
                      name="examensComplementaires"
                      value={formData.examensComplementaires}
                      onChange={handleInputChange}
                      placeholder="Examens demandés ou réalisés..."
                      rows="3"
                      className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md resize-none"
                    />
                  </div>

                  {/* Pièces jointes */}
                  <div className="space-y-4">
                    {/* Fichiers existants */}
                    {Array.isArray(formData.piecesJointesExistantes) && formData.piecesJointesExistantes.length > 0 && (
                      <div className="space-y-3">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                          Pièces jointes existantes
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {formData.piecesJointesExistantes.map((fichier, idx) => (
                            <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                              <a 
                                href={`http://localhost:5000/uploads/${encodeURIComponent(fichier)}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                              >
                                <span>{getFileIcon(fichier)}</span>
                                <span className="text-sm">{fichier}</span>
                              </a>
                              <button 
                                type="button" 
                                onClick={() => handleRemoveExistingFile(idx)}
                                className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-all duration-200"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Nouveaux fichiers */}
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Ajouter de nouvelles pièces jointes
                      </label>
                      <input 
                        type="file" 
                        name="piecesJointes" 
                        multiple 
                        onChange={handleFileUpload}
                        className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      {Array.isArray(formData.piecesJointes) && formData.piecesJointes.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Fichiers sélectionnés :</p>
                          <div className="flex flex-wrap gap-2">
                            {formData.piecesJointes.map((file, index) => (
                              <span key={index} className="flex items-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
                                <Paperclip className="h-3 w-3" />
                                {file.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer avec boutons */}
                <footer className="p-6 border-t border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 rounded-b-3xl">
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md active:scale-95"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                    >
                      <Save className="h-5 w-5" />
                      {formData.id ? 'Mettre à jour' : 'Enregistrer le dossier'}
                    </button>
                  </div>
                </footer>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DossierMedical;

