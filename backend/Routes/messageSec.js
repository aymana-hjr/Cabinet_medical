const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. Récupérer tous les messages pour un utilisateur (boîte de réception)
router.get('/:userId', (req, res) => {
  const userId = req.params.userId;

  const query = `
    SELECT m.*, u1.nom as expediteur_nom, u1.prenom as expediteur_prenom, u1.email as expediteur_email,
           u2.nom as destinataire_nom, u2.prenom as destinataire_prenom, u2.email as destinataire_email,
           CASE 
             WHEN u1.email LIKE '%medecin%' OR u1.nom = 'Tabanga' OR u1.nom = 'Hajry' OR u1.nom = 'Hajry Aymen' THEN 'medecin'
             WHEN u1.email LIKE '%secretaire%' THEN 'secretaire'
             ELSE 'patient'
           END AS role,
           CASE 
             WHEN u2.email LIKE '%medecin%' OR u2.nom = 'Tabanga' OR u2.nom = 'Hajry' OR u2.nom = 'Hajry Aymen' THEN 'medecin'
             WHEN u2.email LIKE '%secretaire%' THEN 'secretaire'
             ELSE 'patient'
           END AS destinataire_role
    FROM messages m
    JOIN users u1 ON m.expediteur_id = u1.id
    JOIN users u2 ON m.destinataire_id = u2.id
    WHERE m.destinataire_id = ? OR m.expediteur_id = ?
    ORDER BY m.date_envoi DESC`;

  db.query(query, [userId, userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des messages:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

    // Séparer les messages reçus et envoyés
    const messagesRecus = results
      .filter(m => m.destinataire_id == userId)
      .map(m => ({
        ...m,
        type: 'recu',
        expediteur: `${m.expediteur_nom} ${m.expediteur_prenom}`,
        destinataire: 'Vous'
      }));

    const messagesEnvoyes = results
      .filter(m => m.expediteur_id == userId)
      .map(m => ({
        ...m,
        type: 'envoye',
        expediteur: 'Vous',
        destinataire: `${m.destinataire_nom} ${m.destinataire_prenom}`
      }));

    res.json({
      boiteReception: messagesRecus,
      messagesEnvoyes: messagesEnvoyes
    });
  });
});

// 2. Récupérer un message spécifique
router.get('/:userId/message/:messageId', (req, res) => {
  const { userId, messageId } = req.params;

  const query = `
    SELECT m.*, u1.nom as expediteur_nom, u1.prenom as expediteur_prenom, u1.email as expediteur_email,
           u2.nom as destinataire_nom, u2.prenom as destinataire_prenom, u2.email as destinataire_email,
           CASE 
             WHEN u1.email LIKE '%medecin%' OR u1.nom = 'Tabanga' OR u1.nom = 'Hajry' OR u1.nom = 'Hajry Aymen' THEN 'medecin'
             WHEN u1.email LIKE '%secretaire%' THEN 'secretaire'
             ELSE 'patient'
           END AS role,
           CASE 
             WHEN u2.email LIKE '%medecin%' OR u2.nom = 'Tabanga' OR u2.nom = 'Hajry' OR u2.nom = 'Hajry Aymen' THEN 'medecin'
             WHEN u2.email LIKE '%secretaire%' THEN 'secretaire'
             ELSE 'patient'
           END AS destinataire_role
    FROM messages m
    JOIN users u1 ON m.expediteur_id = u1.id
    JOIN users u2 ON m.destinataire_id = u2.id
    WHERE m.id = ? AND (m.destinataire_id = ? OR m.expediteur_id = ?)`;

  db.query(query, [messageId, userId, userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération du message:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Message non trouvé' });
    }

    const message = results[0];
    const responseMessage = {
      ...message,
      type: message.destinataire_id == userId ? 'recu' : 'envoye',
      expediteur: message.destinataire_id == userId ? `${message.expediteur_nom} ${message.expediteur_prenom} - ${message.role === 'medecin' ? 'Médecin' : message.role === 'secretaire' ? 'Secrétaire' : 'Patient'}` : 'Vous',
      destinataire: message.destinataire_id == userId ? 'Vous' : `${message.destinataire_nom} ${message.destinataire_prenom} - ${message.destinataire_role === 'medecin' ? 'Médecin' : message.destinataire_role === 'secretaire' ? 'Secrétaire' : 'Patient'}`
    };

    // Marquer comme lu si c'est un message reçu
    if (message.destinataire_id == userId && !message.est_lu) {
      db.query('UPDATE messages SET est_lu = TRUE WHERE id = ?', [messageId], (updateErr) => {
        if (updateErr) console.error('Erreur lors de la mise à jour du statut lu:', updateErr);
      });
    }

    res.json(responseMessage);
  });
});

// 3. Envoyer un nouveau message
router.post('/send', (req, res) => {
  const { expediteurId, destinataireId, titre, contenu } = req.body;

  if (!expediteurId || !destinataireId || !titre || !contenu) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
  }

  const query = 'INSERT INTO messages (expediteur_id, destinataire_id, titre, contenu) VALUES (?, ?, ?, ?)';

  db.query(query, [expediteurId, destinataireId, titre, contenu], (err, result) => {
    if (err) {
      console.error('Erreur lors de l\'envoi du message:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

    res.status(201).json({
      message: 'Message envoyé avec succès',
      messageId: result.insertId
    });
  });
});

// 4. Supprimer un message
router.delete('/:userId/message/:messageId', (req, res) => {
  const { userId, messageId } = req.params;

  // Vérifier que l'utilisateur a bien accès à ce message
  const checkQuery = 'SELECT id FROM messages WHERE id = ? AND (expediteur_id = ? OR destinataire_id = ?)';

  db.query(checkQuery, [messageId, userId, userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification du message:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

    if (results.length === 0) {
      return res.status(403).json({ message: 'Accès refusé ou message non trouvé' });
    }

    // Supprimer le message
    const deleteQuery = 'DELETE FROM messages WHERE id = ?';
    db.query(deleteQuery, [messageId], (deleteErr) => {
      if (deleteErr) {
        console.error('Erreur lors de la suppression du message:', deleteErr);
        return res.status(500).json({ message: 'Erreur serveur' });
      }

      res.json({ message: 'Message supprimé avec succès' });
    });
  });
});

// 5. Marquer un message comme lu
router.patch('/:messageId/read', (req, res) => {
  const { messageId } = req.params;

  const query = 'UPDATE messages SET est_lu = TRUE WHERE id = ?';

  db.query(query, [messageId], (err) => {
    if (err) {
      console.error('Erreur lors de la mise à jour du statut lu:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }

    res.json({ message: 'Message marqué comme lu' });
  });
});

// 6. Récupérer les utilisateurs pour la liste des destinataires
router.get('/:userId/users/contacts', (req, res) => {
  const userId = req.params.userId;
  
  // Vérifier que userId est un nombre valide
  if (!userId || isNaN(parseInt(userId))) {
    console.error('userId invalide pour la récupération des contacts:', userId);
    return res.status(400).json({ message: 'ID utilisateur invalide' });
  }

  console.log('Récupération des contacts pour userId:', userId);

  // Exclure l'utilisateur courant
  const query = `
    SELECT id, nom, prenom, email, 
    CASE 
      WHEN email LIKE '%medecin%' OR nom = 'Tabanga' OR nom = 'Hajry' OR nom = 'Hajry Aymen' THEN 'medecin'
      WHEN email LIKE '%secretaire%' THEN 'secretaire'
      ELSE 'patient'
    END AS role
    FROM users
    WHERE id != ? 
    AND NOT (email LIKE '%secretaire%' OR (nom = 'hajar' AND prenom = 'hajry') OR acteur = 'secretaire')
    ORDER BY nom, prenom`;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des contacts:', err);
      console.error('Détails de l\'erreur SQL:', JSON.stringify(err, null, 2));
      return res.status(500).json({ message: 'Erreur serveur', details: err.message });
    }
    
    console.log(`${results.length} contacts trouvés pour l'utilisateur ${userId}`);
    res.json(results);
  });
});

module.exports = router;