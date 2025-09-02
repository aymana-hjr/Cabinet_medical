const express = require('express');
const router = express.Router();
const db = require('../db');

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

// 🔐 Middleware JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token manquant' });
  
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) return res.status(403).json({ message: 'Token invalide' });
      req.user = user;
      next();
    });
  };

// Récupérer tous les messages d'un patient (envoyés ET reçus)
router.get('/:patientId', (req, res) => {
    const patientId = req.params.patientId;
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
      WHERE m.expediteur_id = ? OR m.destinataire_id = ?
      ORDER BY m.date_envoi DESC
    `;

    db.query(query, [patientId, patientId], (err, results) => {
      if (err) {
        console.error("Erreur lors de la récupération de la conversation:", err);
        return res.status(500).json({ message: "Erreur lors de la récupération des messages", error: err });
      }
      res.json(results);
    });
  });

 // Marquer un message comme lu 
 router.patch('/lu/:id', (req, res) => {
    const id = req.params.id;
    db.query(
      'UPDATE messages SET est_lu = 1 WHERE id = ?',
      [id],
      (err) => {
        if (err) {
          return res.status(500).json({ message: "Erreur lors de la mise à jour", error: err });
        }
        res.json({ success: true });
      }
    );
  });

  // Supprimer un message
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
  
// Envoyer un nouveau message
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