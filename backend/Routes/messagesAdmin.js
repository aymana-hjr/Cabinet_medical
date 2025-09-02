const express = require('express');
const router = express.Router();
const db = require('../db');

// Voir tous les messages (avec infos expéditeur/destinataire)
router.get('/', (req, res) => {
  const query = `
    SELECT 
      m.*,
      exp.nom as expediteur_nom,
      exp.prenom as expediteur_prenom,
      dest.nom as destinataire_nom,
      dest.prenom as destinataire_prenom
    FROM messages m
    LEFT JOIN users exp ON m.expediteur_id = exp.id
    LEFT JOIN users dest ON m.destinataire_id = dest.id
    ORDER BY m.date_envoi DESC
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error("Erreur lors de la récupération des messages:", err);
      return res.status(500).json({ message: "Erreur lors de la récupération des messages", error: err });
    }
    res.json(results);
  });
});

router.post('/', (req, res) => {
  const { expediteur_id, destinataire_id, titre, contenu } = req.body;
  if (!expediteur_id || !destinataire_id || !titre || !contenu) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }
  db.query(
    'INSERT INTO messages (expediteur_id, destinataire_id, titre, contenu) VALUES (?, ?, ?, ?)',
    [expediteur_id, destinataire_id, titre, contenu],
    (err, result) => {
      if (err) {
        console.error("Erreur lors de l'insertion du message:", err);
        return res.status(500).json({ message: "Erreur lors de l'envoi du message." });
      }
      res.status(201).json({ message: 'Message envoyé avec succès !', insertId: result.insertId });
    }
  );
});

// Supprimer un message par ID
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  db.query(
    'DELETE FROM messages WHERE id = ?',
    [id],
    (err) => {
      if (err) {
        return res.status(500).json({ message: "Erreur lors de la suppression", error: err });
      }
      res.json({ success: true });
    }
  );
});

// (Optionnel) Envoyer un message en tant qu’admin
router.post('/', (req, res) => {
  const { expediteur_id, destinataire_id, titre, contenu } = req.body;
  if (!expediteur_id || !destinataire_id || !titre || !contenu) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }
  db.query(
    'INSERT INTO messages (expediteur_id, destinataire_id, titre, contenu) VALUES (?, ?, ?, ?)',
    [expediteur_id, destinataire_id, titre, contenu],
    (err, result) => {
      if (err) {
        console.error("Erreur lors de l'insertion du message:", err);
        return res.status(500).json({ message: "Erreur lors de l'envoi du message." });
      }
      res.status(201).json({ message: 'Message envoyé avec succès !', insertId: result.insertId });
    }
  );
});

module.exports = router;