// routes/medecins.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// 🔹 Récupérer tous les médecins
router.get('/', (req, res) => {
  db.query('SELECT id, nom, prenom, specialite FROM medecins', (err, results) => {
    if (err) {
      console.error('Erreur récupération médecins:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    res.json(results);
  });
});


module.exports = router;
