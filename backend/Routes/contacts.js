const express = require('express');
const router = express.Router();
const db = require('../db');

// Récupérer seulement les patients et les secrétaires avec nom et prénom
router.get('/', (req, res) => {
  const patientsQuery = "SELECT id, nom, prenom, 'patient' as type FROM patients";
  const secretairesQuery = "SELECT id, nom, prenom, 'secretaire' as type FROM secretaires";

  db.query(`${patientsQuery} UNION ${secretairesQuery}`, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Erreur lors de la récupération des contacts", error: err });
    }
    res.json(results);
  });
});

module.exports = router;