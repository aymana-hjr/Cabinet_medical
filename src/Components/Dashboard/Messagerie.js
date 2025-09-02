import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Search, 
  
  Clock, 
  Plus,
  Star,

  MessageSquare,

  Smile,
  Paperclip,
  ArrowLeft,
  Trash2,
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Shield,
  Badge,
  Building,
  
  MessageCircle,
  Eye,
  
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Messagerie = () => {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [newMessageData, setNewMessageData] = useState({
    destinataire_id: '',
    titre: '',
    contenu: ''
  });
  const [activeFilter, setActiveFilter] = useState('Reçus');
  const [isMobileView, setIsMobileView] = useState(false);
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUserDetails, setShowUserDetails] = useState(false);

  // Récupération de l'utilisateur connecté depuis localStorage
  const user = JSON.parse(localStorage.getItem('user'));
  const expediteur_id = user?.id;

  const messagesEndRef = useRef(null);

  // Récupération des messages depuis l'API
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch('/api/messagesAdmin');
        const data = await response.json();
        setMessages(data);
        
        // Extraire les contacts uniques
        const uniqueContacts = [];
        const contactIds = new Set();
        
        data.forEach(message => {
          if (message.expediteur_id && !contactIds.has(message.expediteur_id)) {
            uniqueContacts.push({
              id: message.expediteur_id,
              nom: `${message.expediteur_prenom} ${message.expediteur_nom}`,
              type: message.expediteur_type || 'contact'
            });
            contactIds.add(message.expediteur_id);
          }
          
          if (message.destinataire_id && !contactIds.has(message.destinataire_id)) {
            uniqueContacts.push({
              id: message.destinataire_id,
              nom: `${message.destinataire_prenom} ${message.destinataire_nom}`,
              type: message.destinataire_type || 'contact'
            });
            contactIds.add(message.destinataire_id);
          }
        });
        
        setContacts(uniqueContacts);
        setIsLoading(false);
      } catch (error) {
        console.error("Erreur lors de la récupération des messages:", error);
        setIsLoading(false);
      }
    };
    
    fetchMessages();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await fetch('/api/contacts');
      const data = await response.json();
      setContacts(data);
    } catch (error) {
      console.error("Erreur lors de la récupération des contacts:", error);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedMessage]);

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Hier';
    } else {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'patient': return 'bg-blue-500';
      case 'medecin': return 'bg-green-500';
      case 'secretaire': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'patient': return <User className="w-4 h-4" />;
      case 'medecin': return <Shield className="w-4 h-4" />;
      case 'secretaire': return <Building className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'patient': return 'Patient';
      case 'medecin': return 'Médecin';
      case 'secretaire': return 'Secrétaire';
      default: return 'Contact';
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedMessage) return;

    try {
      const response = await fetch('/api/messagesAdmin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expediteur_id, // dynamique
          destinataire_id: selectedMessage.expediteur_id,
          titre: `Re: ${selectedMessage.titre}`,
          contenu: newMessage
        })
      });

      if (response.ok) {
        const result = await response.json();
        // Ajouter le nouveau message à la liste
        const newMsg = {
          id: result.messageId,
          expediteur_id,
          destinataire_id: selectedMessage.expediteur_id,
          titre: `Re: ${selectedMessage.titre}`,
          contenu: newMessage,
          date_envoi: new Date().toISOString(),
          est_lu: false,
          expediteur_prenom: user?.prenom,
          expediteur_nom: user?.nom,
          expediteur_type: user?.acteur,
          destinataire_prenom: selectedMessage.expediteur_prenom,
          destinataire_nom: selectedMessage.expediteur_nom,
          destinataire_type: selectedMessage.expediteur_type
        };
        
        setMessages(prev => [newMsg, ...prev]);
        setNewMessage('');
      } else {
        alert("Erreur lors de l'envoi du message");
      }
    } catch (error) {
      console.error("Erreur envoi message:", error);
      alert("Erreur lors de l'envoi du message");
    }
  };

  const handleNewMessage = async () => {
    if (!newMessageData.destinataire_id || !newMessageData.titre || !newMessageData.contenu) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    try {
      const response = await fetch('/api/messagesAdmin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expediteur_id, // dynamique
          destinataire_id: parseInt(newMessageData.destinataire_id),
          titre: newMessageData.titre,
          contenu: newMessageData.contenu
        })
      });

      if (response.ok) {
        const result = await response.json();
        // Ajouter le nouveau message à la liste
        const newMsg = {
          id: result.messageId,
          expediteur_id,
          destinataire_id: parseInt(newMessageData.destinataire_id),
          titre: newMessageData.titre,
          contenu: newMessageData.contenu,
          date_envoi: new Date().toISOString(),
          est_lu: false,
          expediteur_prenom: user?.prenom,
          expediteur_nom: user?.nom,
          expediteur_type: user?.acteur
        };
        
        setMessages(prev => [newMsg, ...prev]);
        setNewMessageData({ destinataire_id: '', titre: '', contenu: '' });
        setShowNewMessage(false);
      } else {
        alert("Erreur lors de l'envoi du message");
      }
    } catch (error) {
      console.error("Erreur envoi message:", error);
      alert("Erreur lors de l'envoi du message");
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) return;

    try {
      const response = await fetch(`/api/messagesAdmin/${messageId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
        if (selectedMessage?.id === messageId) {
          setSelectedMessage(null);
        }
      } else {
        alert("Erreur lors de la suppression");
      }
    } catch (error) {
      console.error("Erreur suppression:", error);
      alert("Erreur lors de la suppression du message");
    }
  };

  const markAsRead = (messageId) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, est_lu: true } : msg
    ));
  };

  const toggleImportant = (messageId) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, est_important: !msg.est_important } : msg
    ));
  };



  // Filtrer les messages selon le filtre actif et la recherche
  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         message.contenu.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         `${message.expediteur_prenom} ${message.expediteur_nom}`.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === 'Non lus') return !message.est_lu && matchesSearch && message.destinataire_id === expediteur_id;
    if (activeFilter === 'Importants') return message.est_important && matchesSearch;
    if (activeFilter === 'Reçus') return message.destinataire_id === expediteur_id && matchesSearch;
    if (activeFilter === 'Envoyés') return message.expediteur_id === expediteur_id && matchesSearch;
    return matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Panneau de gauche - Liste des messages */}
      <div className={`
        w-full md:w-96 flex flex-col bg-white shadow-lg
        ${isMobileView && selectedMessage ? 'hidden' : 'flex'}
      `}>
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Messagerie</h1>
                <p className="text-blue-100 text-sm">Gestion des communications</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewMessage(true)}
              className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Barre de recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-white focus:border-transparent bg-blue-500/20 text-white placeholder-blue-200" 
            />
          </div>
        </div>

        {/* Filtres */}
        <div className="px-4 py-3 border-b border-gray-100 flex gap-2 bg-gray-50 flex-shrink-0 overflow-x-auto">
          {['Tous', 'Reçus', 'Envoyés', 'Non lus', 'Importants'].map((filter) => (
            <motion.button 
              key={filter} 
              whileHover={{ scale: 1.05 }} 
              whileTap={{ scale: 0.95 }} 
              onClick={() => setActiveFilter(filter)} 
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeFilter === filter ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}
            >
              {filter}
            </motion.button>
          ))}
        </div>

        {/* Liste des messages */}
        <div className="flex-1 overflow-y-auto">
          {filteredMessages.length > 0 ? (
            filteredMessages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.2 }}
                onClick={() => { 
                  setSelectedMessage(message); 
                  if (!message.est_lu) markAsRead(message.id); 
                }}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-all ${selectedMessage?.id === message.id ? 'bg-blue-100 border-l-4 border-blue-500' : 'hover:bg-gray-50'} ${!message.est_lu ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`relative w-12 h-12 rounded-full ${getTypeColor(message.expediteur_type)} flex items-center justify-center text-white font-medium text-sm shadow-md flex-shrink-0`}>
                    {message.expediteur_prenom ? message.expediteur_prenom.charAt(0) : ''}
                    {message.expediteur_nom ? message.expediteur_nom.charAt(0) : ''}
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      {getTypeIcon(message.expediteur_type)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h3 className={`text-sm font-medium text-gray-900 truncate ${!message.est_lu ? 'font-bold' : ''}`}>
                          {message.expediteur_prenom} {message.expediteur_nom}
                        </h3>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(message.expediteur_type)} text-white`}>
                          {getTypeLabel(message.expediteur_type)}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                        {formatTime(message.date_envoi)}
                      </span>
                    </div>
                    <p className={`text-sm text-gray-700 truncate mt-1 ${!message.est_lu ? 'font-semibold' : ''}`}>
                      {message.titre}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      {!message.est_lu && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <Eye className="w-3 h-3 mr-1" />
                          Nouveau
                        </span>
                      )}
                      {message.est_important && (
                        <Star className="w-4 h-4 text-yellow-500 fill-current ml-auto" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
              <MessageCircle className="w-12 h-12 mb-2" />
              <p>Aucun message trouvé</p>
            </div>
          )}
        </div>
      </div>

      {/* Panneau de droite - Conversation */}
      <div className={`
        flex-1 flex-col
        ${isMobileView && !selectedMessage ? 'hidden' : 'flex'}
        ${!isMobileView && !selectedMessage ? 'hidden md:flex' : 'flex'}
      `}>
        {selectedMessage ? (
          <>
            {/* Header de la conversation */}
            <div className="p-4 bg-white border-b border-gray-200 shadow-sm flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {isMobileView && (
                    <motion.button 
                      onClick={() => setSelectedMessage(null)} 
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg mr-2"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </motion.button>
                  )}
                  <div className={`relative w-12 h-12 rounded-full ${getTypeColor(selectedMessage.expediteur_type)} flex items-center justify-center text-white font-medium shadow-md flex-shrink-0`}>
                    {selectedMessage.expediteur_prenom ? selectedMessage.expediteur_prenom.charAt(0) : ''}
                    {selectedMessage.expediteur_nom ? selectedMessage.expediteur_nom.charAt(0) : ''}
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      {getTypeIcon(selectedMessage.expediteur_type)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900">
                        {selectedMessage.expediteur_prenom} {selectedMessage.expediteur_nom}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(selectedMessage.expediteur_type)} text-white`}>
                        {getTypeLabel(selectedMessage.expediteur_type)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {selectedMessage.expediteur_type === 'patient' ? 'Patient' : 
                       selectedMessage.expediteur_type === 'medecin' ? 'Médecin' : 
                       selectedMessage.expediteur_type === 'secretaire' ? 'Secrétaire' : 'Contact'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <motion.button 
                    whileHover={{ scale: 1.1 }} 
                    whileTap={{ scale: 0.9 }} 
                    onClick={() => setShowUserDetails(!showUserDetails)} 
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                    title="Détails utilisateur"
                  >
                    <User className="w-4 h-4" />
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.1 }} 
                    whileTap={{ scale: 0.9 }} 
                    onClick={() => toggleImportant(selectedMessage.id)} 
                    className={`p-2 rounded-lg ${selectedMessage.est_important ? 'text-yellow-500 bg-yellow-50' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                    <Star className="w-4 h-4" />
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.1 }} 
                    whileTap={{ scale: 0.9 }} 
                    onClick={() => handleDeleteMessage(selectedMessage.id)} 
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Détails utilisateur (panneau latéral) */}
            <AnimatePresence>
              {showUserDetails && (
                <motion.div
                  initial={{ opacity: 0, x: 300 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 300 }}
                  className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl border-l border-gray-200 z-10"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Détails utilisateur</h3>
                      <button 
                        onClick={() => setShowUserDetails(false)}
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      {/* Avatar et infos principales */}
                      <div className="text-center">
                        <div className={`relative w-20 h-20 rounded-full ${getTypeColor(selectedMessage.expediteur_type)} flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 shadow-lg`}>
                          {selectedMessage.expediteur_prenom ? selectedMessage.expediteur_prenom.charAt(0) : ''}
                          {selectedMessage.expediteur_nom ? selectedMessage.expediteur_nom.charAt(0) : ''}
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
                            {getTypeIcon(selectedMessage.expediteur_type)}
                          </div>
                        </div>
                        <h4 className="text-xl font-semibold text-gray-900">
                          {selectedMessage.expediteur_prenom} {selectedMessage.expediteur_nom}
                        </h4>
                        <p className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(selectedMessage.expediteur_type)} text-white mt-2`}>
                          {getTypeLabel(selectedMessage.expediteur_type)}
                        </p>
                      </div>

                      {/* Informations de contact */}
                      <div className="space-y-4">
                        <h5 className="font-medium text-gray-900 flex items-center">
                          <Phone className="w-4 h-4 mr-2 text-gray-500" />
                          Contact
                        </h5>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-2 text-gray-400" />
                            <span>email@example.com</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-2 text-gray-400" />
                            <span>+33 6 12 34 56 78</span>
                          </div>
                        </div>
                      </div>

                      {/* Informations spécifiques au type */}
                      {selectedMessage.expediteur_type === 'patient' && (
                        <div className="space-y-4">
                          <h5 className="font-medium text-gray-900 flex items-center">
                            <User className="w-4 h-4 mr-2 text-gray-500" />
                            Informations patient
                          </h5>
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Date de naissance: 15/03/1985</span>
                            </div>
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Adresse: 123 Rue de la Paix, Paris</span>
                            </div>
                            <div className="flex items-center">
                              <Shield className="w-4 h-4 mr-2 text-gray-400" />
                              <span>N° Sécurité sociale: 1234567890123</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedMessage.expediteur_type === 'medecin' && (
                        <div className="space-y-4">
                          <h5 className="font-medium text-gray-900 flex items-center">
                            <Shield className="w-4 h-4 mr-2 text-gray-500" />
                            Informations médecin
                          </h5>
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Badge className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Spécialité: Cardiologie</span>
                            </div>
                            <div className="flex items-center">
                              <Shield className="w-4 h-4 mr-2 text-gray-400" />
                              <span>N° Ordre: 123456789</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {selectedMessage.expediteur_type === 'secretaire' && (
                        <div className="space-y-4">
                          <h5 className="font-medium text-gray-900 flex items-center">
                            <Building className="w-4 h-4 mr-2 text-gray-500" />
                            Informations secrétaire
                          </h5>
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Badge className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Poste: Secrétaire médicale</span>
                            </div>
                            <div className="flex items-center">
                              <Building className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Service: Accueil</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Statistiques */}
                      <div className="space-y-4">
                        <h5 className="font-medium text-gray-900 flex items-center">
                          <MessageCircle className="w-4 h-4 mr-2 text-gray-500" />
                          Activité
                        </h5>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">12</div>
                            <div className="text-gray-600">Messages</div>
                          </div>
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">8</div>
                            <div className="text-gray-600">Réponses</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Contenu de la conversation */}
            <div className="flex-1 p-4 sm:p-6 bg-gray-50 overflow-y-auto relative">
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="max-w-4xl mx-auto space-y-6"
              >
                {/* Message principal */}
                <div className={`flex ${selectedMessage.expediteur_id === expediteur_id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-md lg:max-w-lg ${selectedMessage.expediteur_id === expediteur_id ? 'order-2' : 'order-1'}`}>
                    <div className={`rounded-2xl p-4 shadow-sm ${
                      selectedMessage.expediteur_id === expediteur_id 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white text-gray-900 border border-gray-200'
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className={`w-6 h-6 rounded-full ${getTypeColor(selectedMessage.expediteur_type)} flex items-center justify-center text-white text-xs`}>
                          {selectedMessage.expediteur_prenom ? selectedMessage.expediteur_prenom.charAt(0) : ''}
                        </div>
                        <span className={`text-xs ${selectedMessage.expediteur_id === expediteur_id ? 'text-blue-100' : 'text-gray-500'}`}>
                          {selectedMessage.expediteur_prenom} {selectedMessage.expediteur_nom}
                        </span>
                        <span className={`text-xs ${selectedMessage.expediteur_id === expediteur_id ? 'text-blue-100' : 'text-gray-400'}`}>
                          {formatTime(selectedMessage.date_envoi)}
                        </span>
                      </div>
                      <h3 className={`font-semibold mb-2 ${selectedMessage.expediteur_id === expediteur_id ? 'text-white' : 'text-gray-900'}`}>
                        {selectedMessage.titre}
                      </h3>
                      <p className={`text-sm leading-relaxed ${selectedMessage.expediteur_id === expediteur_id ? 'text-blue-50' : 'text-gray-700'}`}>
                        {selectedMessage.contenu}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Indicateur de lecture */}
                <div className="flex justify-center">
                  <div className="bg-gray-200 rounded-full px-4 py-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {new Date(selectedMessage.date_envoi).toLocaleString('fr-FR', { 
                      dateStyle: 'full', 
                      timeStyle: 'short' 
                    })}
                  </div>
                </div>
              </motion.div>
              <div ref={messagesEndRef} />
            </div>

            {/* Zone de réponse */}
            <div className="p-4 bg-white border-t border-gray-200 shadow-inner flex-shrink-0">
              <div className="flex items-end space-x-3">
                <div className="flex-1 relative">
                  <textarea 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)} 
                    onKeyDown={(e) => { 
                      if (e.key === 'Enter' && !e.shiftKey) { 
                        e.preventDefault(); 
                        handleSendMessage(); 
                      } 
                    }} 
                    placeholder="Tapez votre réponse..." 
                    className="w-full p-4 border border-gray-300 rounded-2xl resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-24 text-gray-900" 
                    rows="1" 
                    style={{maxHeight: '120px'}} 
                  />
                  <div className="absolute right-3 bottom-3 flex space-x-2">
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                      <Smile className="w-5 h-5" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                      <Paperclip className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.05 }} 
                  whileTap={{ scale: 0.95 }} 
                  onClick={handleSendMessage} 
                  disabled={!newMessage.trim()} 
                  className={`p-4 rounded-2xl transition-all ${newMessage.trim() ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </>
        ) : (
          /* État vide */
          <div className="flex-1 items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 hidden md:flex">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="text-center p-8 max-w-md"
            >
              <MessageCircle className="w-16 h-16 text-blue-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun message sélectionné</h3>
              <p className="text-gray-500 mb-6">Sélectionnez un message dans la liste pour commencer une conversation</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNewMessage(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau message</span>
              </motion.button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Modal Nouveau Message */}
      <AnimatePresence>
        {showNewMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Nouveau message</h3>
                <button
                  onClick={() => setShowNewMessage(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleNewMessage(); }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destinataire
                  </label>
                  <select
                    value={newMessageData.destinataire_id}
                    onChange={(e) => setNewMessageData(prev => ({ ...prev, destinataire_id: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Sélectionner un destinataire</option>
                    {contacts.map(contact => (
                      <option key={contact.id} value={contact.id}>
                        {contact.nom} ({contact.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sujet
                  </label>
                  <input
                    type="text"
                    value={newMessageData.titre}
                    onChange={(e) => setNewMessageData(prev => ({ ...prev, titre: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Sujet du message"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    value={newMessageData.contenu}
                    onChange={(e) => setNewMessageData(prev => ({ ...prev, contenu: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows="4"
                    placeholder="Contenu du message"
                    required
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowNewMessage(false)}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md"
                  >
                    <div className="flex items-center space-x-2">
                      <Send className="w-4 h-4" />
                      <span>Envoyer</span>
                    </div>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Messagerie;

