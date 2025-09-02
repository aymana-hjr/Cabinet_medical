import React, { useState, useEffect } from 'react';
import { FaPaperPlane, FaInbox, FaEnvelopeOpen, FaTrash, FaSearch, FaUser, FaTimes, FaEdit } from 'react-icons/fa';

const Messagerie = ({ userId }) => {
  // États du composant
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [ongletActif, setOngletActif] = useState('boite-reception');
  const [messageSelectionne, setMessageSelectionne] = useState(null);
  const [modeComposition, setModeComposition] = useState(false);
  const [rechercheTerme, setRechercheTerme] = useState('');
  const [nouveauMessage, setNouveauMessage] = useState({
    destinataire: '',
    sujet: '',
    contenu: ''
  });
  const [loading, setLoading] = useState(true);

  // Charger les messages et les utilisateurs
  useEffect(() => {
    // Vérifier si userId est défini avant de faire les appels API
    if (!userId || isNaN(parseInt(userId))) {
      console.log('[Debug] userId est undefined ou invalide, impossible de charger les messages');
      setLoading(false);
      setMessages([]);
      setUsers([]);
      return;
    }
    
    console.log('[Debug] Chargement des messages avec userId:', userId);

    const fetchData = async () => {
      try {
        // Charger les messages
        // Vérifier que userId est un nombre valide avant de faire l'appel API
        if (!userId || isNaN(parseInt(userId))) {
          console.error('[Debug] userId invalide pour le chargement des messages:', userId);
          setMessages([]);
          return; // Sortir de la fonction pour éviter les appels API suivants
        }
        
        try {
          console.log('[Debug] Tentative de chargement des messages pour userId:', userId);
          const messagesResponse = await fetch(`http://localhost:5000/api/messageSec/${userId}`);
          if (!messagesResponse.ok) {
            throw new Error(`Erreur HTTP: ${messagesResponse.status} - ${await messagesResponse.text()}`);
          }
          const messagesData = await messagesResponse.json();
          console.log('[Debug] Messages reçus:', messagesData);
          
          // Vérifier si la réponse est valide avant de continuer
          if (!messagesData) {
            throw new Error('Données de messages invalides reçues du serveur');
          }
          
          // Vérifier si les données sont définies avant de les traiter
          if (messagesData && messagesData.boiteReception && messagesData.messagesEnvoyes) {
            // Transformer les données pour correspondre à votre format
            const messagesTransformed = [
              ...messagesData.boiteReception.map(m => ({
                id: m.id,
                expediteur: `${m.expediteur_nom} ${m.expediteur_prenom} - ${m.role === 'medecin' ? 'Médecin' : m.role === 'secretaire' ? 'Secrétaire' : 'Patient'}`,
                expediteurId: m.expediteur_id,
                destinataire: `${m.destinataire_nom} ${m.destinataire_prenom}`,
                destinataireId: m.destinataire_id,
                sujet: m.titre,
                contenu: m.contenu,
                dateEnvoi: new Date(m.date_envoi),
                lu: m.est_lu,
                type: 'recu'
              })),
              ...messagesData.messagesEnvoyes.map(m => ({
                id: m.id,
                expediteur: `${m.expediteur_nom} ${m.expediteur_prenom}`,
                expediteurId: m.expediteur_id,
                destinataire: `${m.destinataire_nom} ${m.destinataire_prenom} - ${m.destinataire_role === 'medecin' ? 'Médecin' : m.destinataire_role === 'secretaire' ? 'Secrétaire' : 'Patient'}`,
                destinataireId: m.destinataire_id,
                sujet: m.titre,
                contenu: m.contenu,
                dateEnvoi: new Date(m.date_envoi),
                lu: true,
                type: 'envoye'
              }))
            ];

            setMessages(messagesTransformed);
          } else {
            // Si les données sont undefined ou incomplètes, initialiser avec un tableau vide
            console.error('[Debug] Format de données incorrect:', messagesData);
            setMessages([]);
          }
        } catch (error) {
          console.error('[Debug] Erreur lors du chargement des messages:', error);
          setMessages([]);
          return;
        }

        // Charger les utilisateurs pour la liste des destinataires
        try {
          // Vérifier que userId est un nombre valide avant de faire l'appel API
          if (!userId || isNaN(parseInt(userId))) {
            console.error('[Debug] userId invalide pour le chargement des contacts:', userId);
            setUsers([]);
          } else {
            console.log('[Debug] Chargement des contacts avec URL:', `http://localhost:5000/api/messageSec/${userId}/users/contacts`);
            const usersResponse = await fetch(`http://localhost:5000/api/messageSec/${userId}/users/contacts`);
            
            if (!usersResponse.ok) {
              console.error(`[Debug] Erreur HTTP ${usersResponse.status} lors du chargement des contacts:`, await usersResponse.text());
              setUsers([]);
              return;
            }
            
            const usersData = await usersResponse.json();
            console.log('[Debug] Données des utilisateurs reçues:', usersData);
            // S'assurer que usersData est un tableau avant de le définir
            setUsers(Array.isArray(usersData) ? usersData : []);
          }
        } catch (error) {
          console.error('[Debug] Erreur lors du chargement des contacts:', error);
          setUsers([]);
        }

        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, ongletActif]);

  // Filtrer les messages selon l'onglet actif et le terme de recherche
  const messagesFiltres = messages.filter(message => {
    const correspondOnglet = ongletActif === 'boite-reception' ? message.type === 'recu' : message.type === 'envoye';
    const correspondRecherche = rechercheTerme === '' || 
      message.sujet.toLowerCase().includes(rechercheTerme.toLowerCase()) ||
      message.expediteur.toLowerCase().includes(rechercheTerme.toLowerCase()) ||
      message.contenu.toLowerCase().includes(rechercheTerme.toLowerCase());
    
    return correspondOnglet && correspondRecherche;
  });

  // Compter les messages non lus
  const messagesNonLus = messages.filter(m => m.type === 'recu' && !m.lu).length;

  // Marquer un message comme lu
  const marquerCommeLu = async (messageId) => {
    try {
      await fetch(`http://localhost:5000/api/messageSec/${messageId}/read`, {
        method: 'PATCH'
      });
      
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, lu: true } : msg
      ));
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut lu:', error);
    }
  };

  // Supprimer un message
  const supprimerMessage = async (messageId) => {
    if (!userId) {
      console.error('Impossible de supprimer le message: userId est undefined');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/messageSec/${userId}/message/${messageId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
        setMessageSelectionne(null);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du message:', error);
    }
  };

  // Envoyer un nouveau message
  const envoyerMessage = async () => {
    if (!nouveauMessage.destinataire || !nouveauMessage.sujet || !nouveauMessage.contenu) {
      return;
    }

    if (!userId) {
      console.error('Impossible d\'envoyer le message: userId est undefined');
      return;
    }

    try {
      const destinataireUser = users.find(u => u.id === parseInt(nouveauMessage.destinataire));
      if (!destinataireUser) {
        console.error('Destinataire non trouvé');
        return;
      }

      const response = await fetch('http://localhost:5000/api/messageSec/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expediteurId: userId,
          destinataireId: destinataireUser.id,
          titre: nouveauMessage.sujet,
          contenu: nouveauMessage.contenu
        })
      });

      const data = await response.json();

      if (response.ok) {
        const nouveauMsg = {
          id: data.messageId,
          expediteur: 'Vous',
          expediteurId: userId,
          destinataire: `${destinataireUser.nom} ${destinataireUser.prenom} - ${destinataireUser.role === 'medecin' ? 'Médecin' : destinataireUser.role === 'secretaire' ? 'Secrétaire' : 'Patient'}`,
          destinataireId: destinataireUser.id,
          sujet: nouveauMessage.sujet,
          contenu: nouveauMessage.contenu,
          dateEnvoi: new Date(),
          lu: true,
          type: 'envoye'
        };

        setMessages(prev => [nouveauMsg, ...prev]);
        setNouveauMessage({ destinataire: '', sujet: '', contenu: '' });
        setModeComposition(false);
        setOngletActif('messages-envoyes');
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    }
  };

  // Sélectionner un message et le marquer comme lu
  const selectionnerMessage = async (message) => {
    setMessageSelectionne(message);
    setModeComposition(false);
    
    if (!message.lu && message.type === 'recu') {
      await marquerCommeLu(message.id);
    }
  };

  // Formater la date
  const formaterDate = (date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="flex w-full h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Chargement des messages...</p>
        </div>
      </div>
    );
  }

  // Afficher un message si userId n'est pas défini
  if (!userId) {
    return (
      <div className="flex w-full h-screen bg-gray-50 items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-md max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Impossible d'accéder à la messagerie</h2>
          <p className="text-gray-600 mb-4">Votre session n'est pas correctement initialisée. Veuillez vous reconnecter ou contacter l'administrateur système.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Rafraîchir la page
          </button>
        </div>
      </div>
    );
  }

;

  return (
    <div className="flex w-full h-screen bg-gray-50">

      {/* Sidebar gauche */}
      <div className="w-full md:w-1/3 lg:w-1/4 bg-gradient-to-br from-blue-600 via-blue-700 to-violet-800 text-white flex flex-col">
        {/* Header de la sidebar */}
        <div className="p-6 border-b border-blue-500/30">
          <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <FaInbox className="text-blue-200" />
            Messagerie
          </h1>
          
          {/* Barre de recherche */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={rechercheTerme}
              onChange={(e) => setRechercheTerme(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Onglets */}
        <div className="p-4">
          <div className="space-y-2">
            <button
              onClick={() => {
                setOngletActif('boite-reception');
                setMessageSelectionne(null);
                setModeComposition(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                ongletActif === 'boite-reception'
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FaInbox />
              <span>Boîte de réception</span>
              {messagesNonLus > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {messagesNonLus}
                </span>
              )}
            </button>
            
            <button
              onClick={() => {
                setOngletActif('messages-envoyes');
                setMessageSelectionne(null);
                setModeComposition(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                ongletActif === 'messages-envoyes'
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FaPaperPlane />
              <span>Messages envoyés</span>
            </button>
          </div>
        </div>

        {/* Bouton nouveau message */}
        <div className="p-4">
          <button
            onClick={() => {
              setModeComposition(true);
              setMessageSelectionne(null);
            }}
            className="w-full bg-white text-blue-700 px-4 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
          >
            <FaEdit />
            Nouveau message
          </button>
        </div>

        {/* Liste des messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 space-y-2">
            {messagesFiltres.map((message) => (
              <div
                key={message.id}
                onClick={() => selectionnerMessage(message)}
                className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                  messageSelectionne?.id === message.id
                    ? 'bg-white/20 shadow-lg'
                    : 'bg-white/5 hover:bg-white/15'
                } ${!message.lu && message.type === 'recu' ? 'border-l-4 border-yellow-400' : ''}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FaUser className="text-blue-200 text-sm" />
                    <span className="font-semibold text-sm">
                      {message.type === 'recu' ? message.expediteur : message.destinataire}
                    </span>
                  </div>
                  {!message.lu && message.type === 'recu' && (
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  )}
                </div>
                <h3 className="font-medium text-sm mb-1 line-clamp-1">{message.sujet}</h3>
                <p className="text-blue-100 text-xs line-clamp-2 mb-2">{message.contenu}</p>
                <span className="text-blue-200 text-xs">{formaterDate(message.dateEnvoi)}</span>
              </div>
            ))}
            
            {messagesFiltres.length === 0 && (
              <div className="text-center text-blue-200 py-8">
                <FaInbox className="mx-auto text-4xl mb-4 opacity-50" />
                <p>Aucun message trouvé</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone principale droite */}
      <div className="flex-1 flex flex-col bg-white">
        {modeComposition ? (
          /* Formulaire de composition */
          <div className="flex-1 flex flex-col">
            <div className="bg-white border-b border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <FaEdit className="text-blue-600" />
                  Nouveau message
                </h2>
                <button
                  onClick={() => setModeComposition(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="flex-1 p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Destinataire</label>
                <select
                  value={nouveauMessage.destinataire}
                  onChange={(e) => setNouveauMessage(prev => ({ ...prev, destinataire: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-black"
                >
                  <option value="">Sélectionner un destinataire</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.nom} {user.prenom} - {user.role === 'medecin' ? 'Médecin' : user.role === 'secretaire' ? 'Secrétaire' : 'Patient'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sujet</label>
                <input
                  type="text"
                  value={nouveauMessage.sujet}
                  onChange={(e) => setNouveauMessage(prev => ({ ...prev, sujet: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-black"
                  placeholder="Entrez le sujet du message"
                />
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={nouveauMessage.contenu}
                  onChange={(e) => setNouveauMessage(prev => ({ ...prev, contenu: e.target.value }))}
                  className="w-full h-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none text-black"
                  placeholder="Tapez votre message ici..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={envoyerMessage}
                  disabled={!nouveauMessage.destinataire || !nouveauMessage.sujet || !nouveauMessage.contenu}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
                >
                  <FaPaperPlane />
                  Envoyer
                </button>
                <button
                  onClick={() => setModeComposition(false)}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-all duration-200"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        ) : messageSelectionne ? (
          /* Affichage du message sélectionné */
          <div className="flex-1 flex flex-col">
            <div className="bg-white border-b border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <FaEnvelopeOpen className="text-blue-600" />
                  {messageSelectionne.sujet}
                </h2>
                <button
                  onClick={() => supprimerMessage(messageSelectionne.id)}
                  className="text-red-500 hover:text-red-700 transition-colors duration-200 p-2 hover:bg-red-50 rounded-lg"
                  title="Supprimer le message"
                >
                  <FaTrash />
                </button>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <FaUser className="text-gray-400" />
                  <span>
                    <strong>De :</strong> {messageSelectionne.expediteur}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <FaUser className="text-gray-400" />
                  <span>
                    <strong>À :</strong> {messageSelectionne.destinataire}
                  </span>
                </div>
                <span>
                  <strong>Date :</strong> {formaterDate(messageSelectionne.dateEnvoi)}
                </span>
              </div>
            </div>

            <div className="flex-1 p-6">
              <div className="bg-gray-50 rounded-lg p-6 h-full">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {messageSelectionne.contenu}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* État par défaut - aucun message sélectionné */
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center text-gray-500">
              <FaInbox className="mx-auto text-6xl mb-4 opacity-30" />
              <h3 className="text-xl font-medium mb-2">Sélectionnez un message</h3>
              <p>Choisissez un message dans la liste pour l'afficher ici</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messagerie;

