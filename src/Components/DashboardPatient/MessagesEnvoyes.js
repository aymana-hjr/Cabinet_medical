import React, { useState } from 'react';
import axios from 'axios';
import { useMessages } from '../../contexts/MessageContext';
import { Mail, LoaderCircle, AlertTriangle, Trash2, X, Send, PlusCircle, MessageCircle, Clock, User } from 'lucide-react';

export default function MessagesEnvoyes() {
  const { messages, loading, fetchMessages, setMessages } = useMessages();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [error, setError] = useState(null);

  const patient = JSON.parse(localStorage.getItem('user'));
  const patientId = patient?.id;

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

  // Gérer le clic sur un message
  const handleMessageClick = (message) => {
    setSelectedMessage(message);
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

    const sentMessages = messages.filter(message => message.expediteur_id === patientId);

    if (sentMessages.length === 0) {
      return (
        <div className="flex flex-col justify-center items-center h-80 text-center space-y-6 p-8">
          <div className="relative">
            <div className="p-6 bg-gradient-to-br from-slate-100 to-blue-100 dark:from-slate-700 dark:to-slate-600 rounded-3xl">
              <Send className="h-20 w-20 text-slate-400 dark:text-slate-300" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">0</span>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Aucun message envoyé</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">
              Vous n'avez envoyé aucun message. Commencez une conversation avec votre équipe médicale depuis la boîte de réception.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="p-6">
        <div className="space-y-3">
          {sentMessages.map((message, index) => {
            const expediteurName = `${message.expediteur_prenom || ''} ${message.expediteur_nom || ''}`.trim();
            const destinataireName = `${message.destinataire_prenom || ''} ${message.destinataire_nom || ''}`.trim();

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
                        <div className="p-2 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                          <Send className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                        </div>
                      </div>

                      {/* Contenu du message */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-lg truncate transition-colors duration-200 text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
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
                          <span className="font-medium">À: {destinataireName || 'Destinataire inconnu'}</span>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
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
              <Send className="h-8 w-8 text-white" />
              <h1 className="text-2xl font-bold text-white">Messages envoyés</h1>
            </div>
            <p className="text-white/80 max-w-2xl">
              Historique des messages que vous avez envoyés à votre équipe médicale.
            </p>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
        {renderContent()}
      </div>

      {/* Modal de détail du message */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">{selectedMessage.titre}</h3>
              <button 
                onClick={() => setSelectedMessage(null)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="h-5 w-5 text-slate-500 dark:text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-140px)]">
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">À: {`${selectedMessage.destinataire_prenom || ''} ${selectedMessage.destinataire_nom || ''}`.trim()}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {new Date(selectedMessage.date_envoi).toLocaleDateString('fr-FR', { 
                        day: '2-digit', 
                        month: 'long', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => handleDelete(selectedMessage.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="prose dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{selectedMessage.contenu}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}