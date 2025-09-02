import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  Camera, 
  Edit3, 
  Save, 
  X, 
  Shield, 
  Settings, 
  Trash2, 
  Heart, 
  AlertTriangle, 
  FileText, 
  UserCheck, 
  Bell, 
  Moon, 
  Sun, 
  Eye, 
  EyeOff,
  Lock,
  Droplets,
  Stethoscope,
  Building2,
  CheckCircle
} from 'lucide-react';

const ProfilPatient = () => {
  // États pour les données du patient (simulées)
  const [patientData, setPatientData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    dateNaissance: '',
    adresse: '',
    photoUrl: null,
    numeroSecu: '',
    groupeSanguin: '',
    allergies: '',
    antecedentsMedicaux: ''
  });

  // États pour l'interface
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState({});
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Charger le profil depuis le backend au montage
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.id) {
      axios.get(`/api/profil-patient/${user.id}`)
        .then(res => {
          // Formatage de l'URL de la photo pour qu'elle soit accessible depuis le frontend
          let photoUrl = null;
          
          if (res.data.photo_url) {
            // Vérifier si l'URL est déjà absolue (commence par http:// ou https://)
            if (res.data.photo_url.startsWith('http')) {
              photoUrl = res.data.photo_url;
            } else {
              // Sinon, construire l'URL complète
              photoUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/${res.data.photo_url}`;
            }
          }
          
          console.log('Photo URL reçue:', res.data.photo_url);
          console.log('Photo URL formatée:', photoUrl);
          
          setPatientData({
            ...res.data,
            photoUrl: photoUrl, // URL formatée
            groupeSanguin: res.data.groupe_sanguin || '',
            numeroSecu: res.data.numeroSecu || '',
            antecedentsMedicaux: res.data.antecedents || '',
          });
        })
        .catch((error) => {
          console.error("Erreur lors du chargement du profil:", error);
          setPatientData({});
        });
    }
  }, []);

  // Initialiser les données éditées
  useEffect(() => {
    setEditedData(patientData);
  }, [patientData]);

  // Fonction pour afficher un message de succès
  const showSuccess = (message) => {
    setSuccessMessage(message);
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 3000);
  };

  // Gestion de l'édition
  const handleEdit = () => {
    setIsEditing(true);
    setEditedData(patientData);
  };

  // Sauvegarder le profil dans le backend
  const handleSave = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.id) {
      // Adapter les noms de champs pour le backend
      const toSend = {
        ...editedData,
        photo_url: editedData.photoUrl,
        groupe_sanguin: editedData.groupeSanguin,
        numeroSecu: editedData.numeroSecu,
        antecedents: editedData.antecedentsMedicaux,
        allergies: editedData.allergies || ''
      };
      axios.put(`/api/profil-patient/${user.id}`, toSend)
        .then(() => {
          setPatientData(editedData);
          setIsEditing(false);
          showSuccess('Profil mis à jour avec succès !');
        })
        .catch((error) => {
          console.error("Erreur lors de la sauvegarde du profil:", error);
          alert("Erreur lors de la sauvegarde du profil.");
        });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedData(patientData);
  };

  const handleInputChange = (field, value) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNotificationChange = (type, value) => {
    setEditedData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [type]: value
      }
    }));
  };

  // Gestion du changement de mot de passe
  const handlePasswordChange = () => {
    // Réinitialiser les erreurs
    setPasswordError('');
    
    // Validation côté client
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    
    // Récupérer le token d'authentification
    const token = localStorage.getItem('token');
    if (!token) {
      setPasswordError('Vous devez être connecté pour changer votre mot de passe');
      return;
    }
    
    // Activer l'indicateur de chargement
    setIsChangingPassword(true);
    
    // Appel à l'API pour changer le mot de passe
    axios.post('/api/change-password', {
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      console.log('Réponse du serveur:', response.data);
      setIsChangingPassword(false);
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showSuccess('Mot de passe modifié avec succès !');
    })
    .catch(error => {
      console.error('Erreur lors du changement de mot de passe:', error);
      setIsChangingPassword(false);
      
      if (error.response && error.response.data && error.response.data.message) {
        setPasswordError(error.response.data.message);
      } else {
        setPasswordError('Une erreur est survenue lors du changement de mot de passe');
      }
    });
  };

  // Gestion de la suppression du compte
  const handleDeleteAccount = () => {
    // Simulation de suppression (remplacez par votre logique backend)
    console.log('Suppression du compte simulée');
    setShowDeleteModal(false);
    showSuccess('Demande de suppression enregistrée. Vous recevrez un email de confirmation.');
  };

  // Gestion de l'upload de photo
  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Vérification du type de fichier
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner un fichier image');
        return;
      }
      
      // Vérification de la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La taille du fichier ne doit pas dépasser 5MB');
        return;
      }
      
      const user = JSON.parse(localStorage.getItem('user'));
      if (user?.id) {
        const formData = new FormData();
        formData.append('photo', file);
        axios.post(`/api/profil-patient/${user.id}/photo`, formData)
          .then(res => {
            // Utiliser l'URL complète fournie par le backend si disponible
            const photoUrl = res.data.full_url || 
              (res.data.photo_url ? 
                `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/${res.data.photo_url}` : 
                null);
            
            console.log('Photo URL après upload:', res.data.photo_url);
            console.log('URL complète fournie par le backend:', res.data.full_url);
            console.log('Photo URL utilisée:', photoUrl);
            
            // Met à jour l'URL de la photo dans le state
            setPatientData(prev => ({ ...prev, photoUrl: photoUrl }));
            setEditedData(prev => ({ ...prev, photoUrl: photoUrl }));
            showSuccess('Photo de profil mise à jour !');
          })
          .catch((error) => {
            console.error("Erreur lors de l'upload de la photo:", error);
            alert("Erreur lors de l'upload de la photo.");
          });
      }
    }
  };

  // Calcul de l'âge
  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Validation des champs
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Message de succès */}
        {showSuccessMessage && (
          <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top duration-300">
            <div className="bg-green-500 text-white px-6 py-4 rounded-2xl shadow-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">{successMessage}</span>
            </div>
          </div>
        )}
        
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-purple-600/90"></div>
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-4 left-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
            <div className="absolute bottom-4 right-4 w-24 h-24 bg-white/5 rounded-full blur-lg"></div>
          </div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              {/* Photo de profil */}
              <div className="relative group">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 overflow-hidden shadow-xl">
                  {(isEditing ? editedData.photoUrl : patientData.photoUrl) ? (
                    <img 
                      src={isEditing ? editedData.photoUrl : patientData.photoUrl} 
                      alt="Photo de profil" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        console.error("Erreur de chargement de l'image:", e);
                        e.target.onerror = null; // Évite les boucles infinies
                        e.target.src = ''; // Efface l'image source
                        // Affiche l'icône utilisateur à la place
                        e.target.parentNode.innerHTML = `<div class="w-full h-full flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-12 h-12 md:w-16 md:h-16 text-white/80"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div>`;
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-12 h-12 md:w-16 md:h-16 text-white/80" />
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-2 bg-white text-blue-600 rounded-full shadow-lg cursor-pointer hover:bg-blue-50 transition-all duration-200 hover:scale-110 active:scale-95">
                  <Camera className="w-4 h-4" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
              
              {/* Informations principales */}
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-sm">
                  {(isEditing ? editedData.prenom : patientData.prenom)} {(isEditing ? editedData.nom : patientData.nom)}
                </h1>
                <p className="text-blue-100 text-lg font-medium">
                  {calculateAge(isEditing ? editedData.dateNaissance : patientData.dateNaissance)} ans • Patient CabinetPro
                </p>
                <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-1 md:space-y-0 text-blue-100/80 text-sm">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {isEditing ? editedData.email : patientData.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {isEditing ? editedData.telephone : patientData.telephone}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Bouton d'édition */}
            <div className="flex items-center space-x-3">
              {!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="group flex items-center gap-3 px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/30 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                >
                  <Edit3 className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                  Modifier le profil
                </button>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 rounded-2xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                  >
                    <Save className="w-5 h-5" />
                    Sauvegarder
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/30 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                  >
                    <X className="w-5 h-5" />
                    Annuler
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Informations personnelles */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                    <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Informations personnelles</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Nom */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Nom</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedData.nom}
                        onChange={(e) => handleInputChange('nom', e.target.value)}
                        className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Votre nom"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.nom}</p>
                    )}
                  </div>
                  
                  {/* Prénom */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Prénom</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedData.prenom}
                        onChange={(e) => handleInputChange('prenom', e.target.value)}
                        className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Votre prénom"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.prenom}</p>
                    )}
                  </div>
                  
                  {/* Email */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Email</label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editedData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`w-full p-3 border rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          validateEmail(editedData.email) ? 'border-slate-300 dark:border-slate-600' : 'border-red-300 dark:border-red-600'
                        }`}
                        placeholder="votre.email@exemple.com"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.email}</p>
                    )}
                  </div>
                  
                  {/* Téléphone */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Téléphone</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editedData.telephone}
                        onChange={(e) => handleInputChange('telephone', e.target.value)}
                        className={`w-full p-3 border rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          validatePhone(editedData.telephone) ? 'border-slate-300 dark:border-slate-600' : 'border-red-300 dark:border-red-600'
                        }`}
                        placeholder="06 12 34 56 78"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.telephone}</p>
                    )}
                  </div>
                  
                  {/* Date de naissance */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Date de naissance</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={editedData.dateNaissance}
                        onChange={(e) => handleInputChange('dateNaissance', e.target.value)}
                        className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">
                        {new Date(patientData.dateNaissance).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                  
                  {/* Numéro de sécurité sociale */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Numéro de sécurité sociale</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedData.numeroSecu}
                        onChange={(e) => handleInputChange('numeroSecu', e.target.value)}
                        className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        placeholder="Votre numéro de sécurité sociale"
                      />
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.numeroSecu}</p>
                    )}
                  </div>
                </div>
                
                {/* Adresse */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Adresse</label>
                  {isEditing ? (
                    <textarea
                      value={editedData.adresse}
                      onChange={(e) => handleInputChange('adresse', e.target.value)}
                      rows="2"
                      className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                      placeholder="Votre adresse complète"
                    />
                  ) : (
                    <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.adresse}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Informations médicales */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-700 dark:to-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                    <Heart className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Informations médicales</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Groupe sanguin */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-red-500" />
                      Groupe sanguin
                    </label>
                    {isEditing ? (
                      <select
                        value={editedData.groupeSanguin}
                        onChange={(e) => handleInputChange('groupeSanguin', e.target.value)}
                        className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      >
                        <option value="">Sélectionner</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    ) : (
                      <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.groupeSanguin}</p>
                    )}
                  </div>
                </div>
                
                {/* Allergies */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Allergies
                  </label>
                  {isEditing ? (
                    <textarea
                      value={editedData.allergies}
                      onChange={(e) => handleInputChange('allergies', e.target.value)}
                      rows="2"
                      placeholder="Listez vos allergies connues (médicaments, aliments, etc.)"
                      className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    />
                  ) : (
                    <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.allergies || 'Aucune allergie connue'}</p>
                  )}
                </div>
                
                {/* Antécédents médicaux */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-500" />
                    Antécédents médicaux
                  </label>
                  {isEditing ? (
                    <textarea
                      value={editedData.antecedentsMedicaux}
                      onChange={(e) => handleInputChange('antecedentsMedicaux', e.target.value)}
                      rows="3"
                      placeholder="Décrivez vos antécédents médicaux (maladies, opérations, traitements...)"
                      className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    />
                  ) : (
                    <p className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl text-slate-900 dark:text-white">{patientData.antecedentsMedicaux || 'Aucun antécédent médical'}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-8">
            
            {/* Sécurité */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-red-50 to-rose-50 dark:from-slate-700 dark:to-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
                    <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Sécurité</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all duration-200 text-left group"
                >
                  <Lock className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">Changer le mot de passe</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Dernière modification il y a 3 mois</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Zone de danger */}
            <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-red-200/50 dark:border-red-800/50 overflow-hidden">
              <div className="p-6 border-b border-red-200/50 dark:border-red-800/50 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
                    <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Zone de danger</h2>
                </div>
              </div>
              
              <div className="p-6">
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="w-full flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl transition-all duration-200 text-left group"
                >
                  <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <div>
                    <p className="font-semibold text-red-700 dark:text-red-400">Supprimer mon compte</p>
                    <p className="text-sm text-red-600 dark:text-red-500">Cette action est irréversible</p>
                  </div>
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* Modale changement de mot de passe */}
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md border border-slate-200/50 dark:border-slate-700/50 animate-in zoom-in-95 duration-300">
              <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-t-3xl">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-white">Changer le mot de passe</h3>
                  <button
                    onClick={() => setShowPasswordModal(false)}
                    className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-slate-600/80 transition-all duration-200 hover:scale-110 active:scale-95"
                  >
                    <X className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                {passwordError && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                    <p className="text-red-600 dark:text-red-400 text-sm font-medium">{passwordError}</p>
                  </div>
                )}
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Mot de passe actuel</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="w-full p-3 pr-12 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Votre mot de passe actuel"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Nouveau mot de passe</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Nouveau mot de passe (min. 8 caractères)"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Confirmer le nouveau mot de passe</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className={`w-full p-3 border rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                      passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword 
                        ? 'border-red-300 dark:border-red-600' 
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                    placeholder="Confirmez votre nouveau mot de passe"
                  />
                  {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                    <p className="text-sm text-red-600 dark:text-red-400">Les mots de passe ne correspondent pas</p>
                  )}
                </div>
              </div>
              
              <div className="p-6 border-t border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 rounded-b-3xl">
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setPasswordError('');
                      setShowPasswordModal(false);
                    }}
                    disabled={isChangingPassword}
                    className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
                    className="px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95 disabled:cursor-not-allowed flex items-center justify-center min-w-[180px]"
                  >
                    {isChangingPassword ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Traitement...
                      </>
                    ) : (
                      "Changer le mot de passe"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modale suppression de compte */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md border border-red-200/50 dark:border-red-800/50 animate-in zoom-in-95 duration-300">
              <div className="p-6 border-b border-red-200/50 dark:border-red-800/50 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-t-3xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
                    <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-white">Supprimer le compte</h3>
                </div>
              </div>
              
              <div className="p-6">
                <p className="text-slate-700 dark:text-slate-300 mb-4">
                  Êtes-vous sûr de vouloir supprimer définitivement votre compte ? Cette action est irréversible et toutes vos données seront perdues.
                </p>
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <p className="text-red-700 dark:text-red-400 text-sm font-medium">
                    ⚠️ Toutes vos données médicales, rendez-vous et documents seront définitivement supprimés.
                  </p>
                </div>
              </div>
              
              <div className="p-6 border-t border-red-200/50 dark:border-red-800/50 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-b-3xl">
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    className="px-6 py-3 text-white bg-gradient-to-r from-red-600 to-rose-600 rounded-xl hover:from-red-700 hover:to-rose-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                  >
                    Supprimer définitivement
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilPatient;
