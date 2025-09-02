import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useMessages } from '../../contexts/MessageContext';
import { Mail, LoaderCircle, AlertTriangle, Trash2, X, Send, PlusCircle, MessageCircle, Clock, User } from 'lucide-react';

export default function BoiteReception() {
  const { messages, loading, fetchMessages, setMessages } = useMessages();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [error, setError] = useState(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [medecins, setMedecins] = useState([]);
  const [newMessage, setNewMessage] = useState({
    destinataire_id: '',
    titre: '',
    contenu: ''
  });

  const patient = JSON.parse(localStorage.getItem('user'));
  const patientId = patient?.id;

  useEffect(() => {
    // Charger la liste des médecins pour le formulaire
    axios.get('/api/medecins')
      .then(res => {
        setMedecins(res.data);
      })
      .catch(err => {
        console.error("Erreur lors de la récupération des médecins:", err);
      });
  }, []);

  // Marquer un message comme lu
  const handleMarkAsRead = async (messageId) => {
    try {
      await axios.patch(`/api/messages/lu/${messageId}`);
      // Mettre à jour l'état local immédiatement pour une meilleure UX
      setMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === messageId ? { ...msg, lu: true } : msg
        )
      );
    } catch (err) {
      console.error("Erreur pour marquer le message comme lu:", err);
    }
  };

  // Supprimer un message
  const handleDelete = async (messageId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) {
      try {
        await axios.delete(`/api/messages/${messageId}`);
        fetchMessages(); // Rafraîchir la liste depuis le contexte
        setSelectedMessage(null); // Fermer la modale
      } catch (err) {
        alert("Erreur lors de la suppression du message.");
        console.error(err);
      }
    }
  };

  const handleNewMessageChange = (e) => {
    const { name, value } = e.target;
    setNewMessage(prev => ({ ...prev, [name]: value }));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.destinataire_id || !newMessage.titre || !newMessage.contenu) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    try {
      await axios.post('/api/messages', {
        ...newMessage,
        expediteur_id: patientId
      });
      setShowComposeModal(false);
      setNewMessage({ destinataire_id: '', titre: '', contenu: '' });
      // Rafraîchir la liste pour voir le nouveau message envoyé
      fetchMessages();
    } catch (err) {
      alert("Erreur lors de l'envoi du message.");
      console.error(err);
    }
  };

  // Gérer le clic sur un message
  const handleMessageClick = (message) => {
    setSelectedMessage(message);
    if (!message.est_lu) {
      handleMarkAsRead(message.id);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col justify-center items-center h-80 space-y-4">
          <div className="relative">
            <LoaderCircle className="animate-spin h-16 w-16 text-blue-500" />
            <div className="absolute inset-0 h-16 w-16 animate-ping rounded-full bg-blue-500/20"></div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">Chargement des messages...</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Veuillez patienter</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col justify-center items-center h-80 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 text-red-600 dark:text-red-400 rounded-2xl p-8 m-6 border border-red-200/50 dark:border-red-800/50">
          <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-2xl mb-4">
            <AlertTriangle className="h-16 w-16" />
          </div>
          <h3 className="text-xl font-bold mb-2">Une erreur est survenue</h3>
          <p className="text-sm text-center max-w-md">{error}</p>
        </div>
      );
    }

    if (messages.length === 0) {
      return (
        <div className="flex flex-col justify-center items-center h-80 text-center space-y-6 p-8">
          <div className="relative">
            <div className="p-6 bg-gradient-to-br from-slate-100 to-blue-100 dark:from-slate-700 dark:to-slate-600 rounded-3xl">
              <Mail className="h-20 w-20 text-slate-400 dark:text-slate-300" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">0</span>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Boîte de réception vide</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">
              Vous n'avez aucun nouveau message. Commencez une conversation avec votre équipe médicale.
            </p>
          </div>
          <button
            onClick={() => setShowComposeModal(true)}
            className="flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
          >
            <PlusCircle className="h-5 w-5" />
            Écrire votre premier message
          </button>
        </div>
      );
    }

    return (
      <div className="p-6">
        <div className="space-y-3">
          {messages
            .filter(message => message.destinataire_id === patientId) // Ne montrer que les messages reçus
            .map((message, index) => {
            const isSentByMe = message.expediteur_id === patientId;
            const expediteurName = `${message.expediteur_prenom || ''} ${message.expediteur_nom || ''}`.trim();
            const destinataireName = `${message.destinataire_prenom || ''} ${message.destinataire_nom || ''}`.trim();

            const contactName = isSentByMe
              ? `À: ${destinataireName || 'Destinataire inconnu'}`
              : `De: ${expediteurName || 'Expéditeur inconnu'}`;

            return (
              <div
                key={message.id}
                className="group animate-in slide-in-from-bottom duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <button
                  onClick={() => handleMessageClick(message)}
                  className="w-full text-left p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Indicateur de statut */}
                      <div className="flex-shrink-0 mt-1">
                        {!message.est_lu && !isSentByMe ? (
                          <div className="relative">
                            <div className="h-3 w-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
                            <div className="absolute inset-0 h-3 w-3 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                          </div>
                        ) : (
                          <div className="p-2 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                            {isSentByMe ? (
                              <Send className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                            ) : (
                              <MessageCircle className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Contenu du message */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className={`font-semibold text-lg truncate transition-colors duration-200 ${
                            message.est_lu && !isSentByMe 
                              ? 'text-slate-600 dark:text-slate-400' 
                              : 'text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400'
                          }`}>
                            {message.titre}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            <span className="whitespace-nowrap">
                              {new Date(message.date_envoi).toLocaleDateString('fr-FR', { 
                                day: '2-digit', 
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <User className="h-4 w-4" />
                          <span className="font-medium">{contactName}</span>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {isSentByMe && <span className="font-semibold text-blue-600 dark:text-blue-400">Vous: </span>}
                          {message.contenu}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-white via-slate-50 to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 shadow-2xl rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
      {/* Header avec gradient et effets visuels */}
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 to-pink-600/90"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-4 left-4 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-4 right-4 w-24 h-24 bg-white/5 rounded-full blur-lg"></div>
        </div>
        
        <div className="relative z-10 flex justify-between items-start">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Mail className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white drop-shadow-sm">Boîte de réception</h1>
                <p className="text-purple-100 text-lg font-medium">Communication sécurisée</p>
              </div>
            </div>
            <p className="text-purple-100/80 text-sm max-w-md">
              Messages entre vous et votre équipe médicale. Toutes vos conversations en un seul endroit.
            </p>
          </div>
          
          <button
            onClick={() => setShowComposeModal(true)}
            className="group flex items-center gap-3 px-6 py-4 text-sm font-semibold text-purple-600 bg-white rounded-2xl hover:bg-purple-50 active:scale-95 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm border border-white/20"
          >
            <PlusCircle className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90" />
            <span>Nouveau Message</span>
          </button>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="min-h-[400px]">
        {renderContent()}
      </div>

      {/* --- Modale pour afficher le message --- */}
      {selectedMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 animate-in fade-in duration-300"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200/50 dark:border-slate-700/50 animate-in zoom-in-95 duration-300"
            onClick={e => e.stopPropagation()}
          >
            <header className="p-6 border-b border-slate-200/80 dark:border-slate-700/80 flex justify-between items-center bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-200 bg-clip-text text-transparent truncate">
                  {selectedMessage.titre}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Conversation avec votre équipe médicale
                </p>
              </div>
              <button 
                onClick={() => setSelectedMessage(null)} 
                className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-slate-600/80 transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
              >
                <X className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </button>
            </header>
            
            <div className="p-8 overflow-y-auto flex-grow bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700">
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-white dark:bg-slate-700 rounded-2xl border border-slate-200/50 dark:border-slate-600/50 shadow-sm">
                  <div className="p-3 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-xl">
                    <User className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-baseline">
                      <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                        {`${selectedMessage.expediteur_prenom || ''} ${selectedMessage.expediteur_nom || ''}`.trim() || 'Expéditeur inconnu'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(selectedMessage.date_envoi).toLocaleString('fr-FR', { 
                          dateStyle: 'long', 
                          timeStyle: 'short' 
                        })}
                      </p>
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {selectedMessage.contenu}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <footer className="p-6 border-t border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-slate-50 to-purple-50 dark:from-slate-800 dark:to-slate-700">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md active:scale-95"
                >
                  Fermer
                </button>
                <button
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="flex items-center gap-2 px-6 py-3 text-white bg-gradient-to-r from-red-500 to-rose-500 rounded-xl hover:from-red-600 hover:to-rose-600 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* --- Modale pour écrire un message --- */}
      {showComposeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setShowComposeModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl m-4 max-h-[90vh] flex flex-col border border-slate-200/50 dark:border-slate-700/50 animate-in zoom-in-95 duration-300"
            onClick={e => e.stopPropagation()}
          >
            <form onSubmit={handleSendMessage} className="flex flex-col h-full">
              <header className="p-6 border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 rounded-t-3xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-200 bg-clip-text text-transparent">
                      Nouveau Message
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Communiquez avec votre équipe médicale
                    </p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setShowComposeModal(false)}
                    className="p-2 rounded-full hover:bg-white/80 dark:hover:bg-slate-600/80 transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                  >
                    <X className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                  </button>
                </div>
              </header>
              
              <div className="p-8 space-y-6 overflow-y-auto flex-grow bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-700">
                <div className="space-y-2">
                  <label htmlFor="destinataire_id" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Médecin destinataire
                  </label>
                  <select
                    id="destinataire_id"
                    name="destinataire_id"
                    value={newMessage.destinataire_id}
                    onChange={handleNewMessageChange}
                    className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <option value="" disabled>Sélectionnez un médecin</option>
                    {medecins.map(medecin => (
                      <option key={medecin.id} value={medecin.id}>
                        Dr. {medecin.prenom} {medecin.nom} ({medecin.specialite})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="titre" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Sujet
                  </label>
                  <input
                    type="text"
                    id="titre"
                    name="titre"
                    value={newMessage.titre}
                    onChange={handleNewMessageChange}
                    className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                    placeholder="Sujet de votre message"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="contenu" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Contenu
                  </label>
                  <textarea
                    id="contenu"
                    name="contenu"
                    value={newMessage.contenu}
                    onChange={handleNewMessageChange}
                    rows="8"
                    className="w-full p-4 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md resize-none"
                    placeholder="Écrivez votre message ici..."
                    required
                  ></textarea>
                </div>
              </div>
              
              <footer className="p-6 border-t border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 rounded-b-3xl">
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowComposeModal(false)}
                    className="px-6 py-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md active:scale-95"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-3 px-6 py-3 text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl active:scale-95"
                  >
                    <Send className="h-5 w-5" />
                    Envoyer le message
                  </button>
                </div>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

