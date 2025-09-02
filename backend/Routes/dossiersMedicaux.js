const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Récupérer tous les dossiers médicaux (admin ou debug)
router.get('/', (req, res) => {
  db.query('SELECT * FROM dossiers_medicaux ORDER BY date_consultation DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur lors de la récupération des dossiers.' });
    }
    res.json(rows);
  });
});

// Récupérer tous les dossiers médicaux d'un patient
router.get('/patient/:patientId', (req, res) => {
  const { patientId } = req.params;
  db.query(
    `SELECT d.*, m.nom AS medecin_nom, m.prenom AS medecin_prenom, m.specialite AS medecin_specialite
     FROM dossiers_medicaux d
     LEFT JOIN medecins m ON d.medecin_id = m.id
     WHERE d.patient_id = ?
     ORDER BY d.date_consultation DESC`,
    [patientId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors de la récupération des dossiers.' });
      }
      res.json(rows);
    }
  );
});

// Recherche de dossiers médicaux d'un patient par mot-clé (nom médecin, date, motif, diagnostic)
router.get('/search/:patientId', (req, res) => {
  const { patientId } = req.params;
  const { q } = req.query; // mot-clé de recherche
  if (!q || !q.trim()) {
    return res.status(400).json({ message: 'Aucun terme de recherche fourni.' });
  }
  const search = `%${q.trim()}%`;
  db.query(
    `SELECT d.*, m.nom AS medecin_nom, m.prenom AS medecin_prenom, m.specialite AS medecin_specialite
     FROM dossiers_medicaux d
     LEFT JOIN medecins m ON d.medecin_id = m.id
     WHERE d.patient_id = ?
       AND (
         m.nom LIKE ?
         OR m.prenom LIKE ?
         OR d.date_consultation LIKE ?
         OR d.motif LIKE ?
         OR d.diagnostic LIKE ?
       )
     ORDER BY d.date_consultation DESC`,
    [patientId, search, search, search, search, search],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors de la recherche.' });
      }
      res.json(rows);
    }
  );
});

// Récupérer un dossier médical par son id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM dossiers_medicaux WHERE id = ?', [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur lors de la récupération du dossier.' });
    }
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'Dossier non trouvé.' });
    res.json(rows[0]);
  });
});

// Ajouter un dossier médical
router.post('/', upload.array('piecesJointes', 10), (req, res) => {
  const {
    patient_id,
    medecin_id,
    rendezvous_id,
    date_consultation,
    motif,
    diagnostic,
    ordonnance,
    examens_complementaires
  } = req.body;

  // Correction : convert rendezvous_id to null if empty
  const rendezvousId = !rendezvous_id || rendezvous_id === 'null' || rendezvous_id === '' ? null : Number(rendezvous_id);

  // Récupère les fichiers uploadés
  const documents = req.files ? req.files.map(f => f.filename) : [];

  db.query(
    `INSERT INTO dossiers_medicaux
    (patient_id, medecin_id, rendezvous_id, date_consultation, motif, diagnostic, ordonnance, examens_complementaires, documents)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    // Utilise rendezvousId ici :
    [patient_id, medecin_id, rendezvousId, date_consultation, motif, diagnostic, ordonnance, examens_complementaires, JSON.stringify(documents)],
    (err, result) => {
      if (err) {
        console.error('Erreur SQL:', err);
        return res.status(500).json({ message: "Erreur lors de l'ajout du dossier.", error: err.message });
      }
      res.json({ message: 'Dossier médical ajouté !' });
    }
  );
});

// Modifier un dossier médical
router.put('/:id', upload.array('piecesJointes', 10), (req, res) => {
  const { id } = req.params;
  const {
    patient_id,
    medecin_id,
    rendezvous_id,
    date_consultation,
    motif,
    diagnostic,
    ordonnance,
    examens_complementaires
  } = req.body;

  const rendezvousId = !rendezvous_id || rendezvous_id === 'null' || rendezvous_id === '' ? null : Number(rendezvous_id);

  let piecesJointesExistantes = [];
  try {
    piecesJointesExistantes = JSON.parse(req.body.piecesJointesExistantes || '[]');
  } catch {}
  const newFiles = req.files ? req.files.map(f => f.filename) : [];
  const allFiles = [...piecesJointesExistantes, ...newFiles];

  db.query(
    `UPDATE dossiers_medicaux SET
      patient_id = ?,
      medecin_id = ?,
      rendezvous_id = ?,
      date_consultation = ?,
      motif = ?,
      diagnostic = ?,
      ordonnance = ?,
      examens_complementaires = ?,
      documents = ?
    WHERE id = ?`,
    // Utilise rendezvousId ici :
    [patient_id, medecin_id, rendezvousId, date_consultation, motif, diagnostic, ordonnance, examens_complementaires, JSON.stringify(allFiles), id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Erreur lors de la modification du dossier.", error: err.message });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Dossier non trouvé.' });
      res.json({ message: 'Dossier médical modifié !' });
    }
  );
});

// Supprimer un dossier médical
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM dossiers_medicaux WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Erreur lors de la suppression du dossier.", error: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Dossier non trouvé.' });
    res.json({ message: 'Dossier médical supprimé.' });
  });
});

module.exports = router; 