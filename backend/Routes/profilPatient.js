const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configurer multer pour stocker les photos dans uploads/photos/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/photos/';
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'patient_' + req.params.id + '_' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// GET /api/profil-patient/:id - Récupérer les infos du patient
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  if (!id) {
    return res.status(400).json({ message: "ID du patient requis" });
  }
  
  try {
    db.query('SELECT * FROM patients WHERE id = ?', [id], (err, results) => {
      if (err) {
        console.error("Erreur SQL lors de la récupération du profil:", err);
        return res.status(500).json({ message: "Erreur lors de la récupération du profil", error: err });
      }
      if (!results || results.length === 0) {
        return res.status(404).json({ message: "Patient non trouvé" });
      }
      
      // S'assurer que tous les champs sont définis pour éviter les erreurs côté client
      const patient = results[0];
      patient.allergies = patient.allergies || '';
      patient.antecedents = patient.antecedents || '';
      patient.groupe_sanguin = patient.groupe_sanguin || '';
      patient.numeroSecu = patient.numeroSecu || '';
      patient.adresse = patient.adresse || '';
      
      res.json(patient);
    });
  } catch (error) {
    console.error("Exception lors de la récupération du profil:", error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération du profil", error: error.message });
  }
});

// PUT /api/profil-patient/:id - Mettre à jour les infos du patient
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const {
    nom,
    prenom,
    dateNaissance,
    telephone,
    email,
    adresse,
    photo_url,
    numeroSecu,
    antecedents,
    allergies,
    groupe_sanguin
  } = req.body;

  // Vérifier que tous les champs requis sont présents
  if (!nom || !prenom || !email) {
    return res.status(400).json({ message: "Les champs nom, prénom et email sont obligatoires" });
  }

  // Utiliser des valeurs par défaut pour les champs optionnels
  const safeAllergies = allergies || '';
  const safeAntecedents = antecedents || '';
  const safeGroupeSanguin = groupe_sanguin || '';
  const safeNumeroSecu = numeroSecu || '';
  const safeAdresse = adresse || '';

  try {
    db.query(
      `UPDATE patients SET nom=?, prenom=?, dateNaissance=?, telephone=?, email=?, adresse=?, photo_url=?, numeroSecu=?, antecedents=?, allergies=?, groupe_sanguin=? WHERE id=?`,
      [nom, prenom, dateNaissance, telephone, email, safeAdresse, photo_url, safeNumeroSecu, safeAntecedents, safeAllergies, safeGroupeSanguin, id],
      (err, result) => {
        if (err) {
          console.error("Erreur SQL lors de la mise à jour du profil:", err);
          return res.status(500).json({ message: "Erreur lors de la mise à jour du profil", error: err });
        }
        res.json({ message: "Profil mis à jour avec succès" });
      }
    );
  } catch (error) {
    console.error("Exception lors de la mise à jour du profil:", error);
    res.status(500).json({ message: "Erreur serveur lors de la mise à jour du profil", error: error.message });
  }
});

// Route POST pour uploader la photo de profil
router.post('/:id/photo', upload.single('photo'), (req, res) => {
  const { id } = req.params;
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier reçu." });
  }
  
  // Utiliser le chemin relatif pour stocker dans la base de données
  // Ce chemin sera utilisé pour construire l'URL complète côté client
  const photoUrl = req.file.path.replace(/\\/g, '/');
  console.log('Chemin de la photo enregistré:', photoUrl);
  
  try {
    db.query('UPDATE patients SET photo_url = ? WHERE id = ?', [photoUrl, id], (err) => {
      if (err) {
        console.error("Erreur SQL lors de la mise à jour de la photo:", err);
        return res.status(500).json({ message: "Erreur lors de la mise à jour de la photo.", error: err });
      }
      
      // Renvoyer le chemin relatif au client
      res.json({ 
        message: "Photo mise à jour avec succès.", 
        photo_url: photoUrl,
        // Inclure également l'URL complète pour faciliter le débogage
        full_url: `${req.protocol}://${req.get('host')}/${photoUrl}`
      });
    });
  } catch (error) {
    console.error("Exception lors de la mise à jour de la photo:", error);
    res.status(500).json({ message: "Erreur serveur lors de la mise à jour de la photo", error: error.message });
  }
});

module.exports = router;
