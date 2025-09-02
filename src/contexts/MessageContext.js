import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const MessageContext = createContext();

export const useMessages = () => useContext(MessageContext);

export const MessageProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Récupérer l'ID du patient depuis le localStorage
  const patientId = JSON.parse(localStorage.getItem('user'))?.id;

  const fetchMessages = () => {
    if (!patientId) {
      setLoading(false);
      console.error("ID du patient non trouvé dans le localStorage. L'utilisateur est-il bien connecté ?");
      return;
    };
    
    console.log(`[Debug] Tentative de récupération des messages pour patientId: ${patientId}`);

    setLoading(true);
    axios.get(`/api/messages/${patientId}`)
      .then(res => {
        console.log('[Debug] Données brutes reçues du backend :', res.data);
        
        // Mapping pour adapter les champs du backend au frontend
        const mapped = res.data.map(msg => ({
          ...msg,
          objet: msg.titre,
          lu: msg.est_lu,
          date: msg.date_envoi,
        }));
        setMessages(mapped.sort((a, b) => new Date(b.date) - new Date(a.date)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  
  useEffect(() => {
    fetchMessages();
  }, [patientId]);
  
  const unreadCount = messages.filter(m => !m.lu).length;

  const value = {
    messages,
    unreadCount,
    loading,
    setMessages,
    fetchMessages, // Pour pouvoir rafraîchir la liste depuis d'autres composants
  };

  return (
    <MessageContext.Provider value={value}>
      {children}
    </MessageContext.Provider>
  );
};
