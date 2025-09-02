// routes/MedecinsSEc.js - Routes pour la gestion des médecins par la secrétaire
const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration de multer pour le stockage des photos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Assurez-vous que le répertoire existe
    const uploadDir = path.join(__dirname, '../uploads/medecins');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'medecin-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Seules les images (jpeg, jpg, png, webp) sont autorisées"));
  }
});

// 🔹 Récupérer tous les médecins avec détails complets
router.get('/', (req, res) => {
  const query = `
    SELECT m.*, 
    (SELECT COUNT(*) FROM rendezvous WHERE medecin_id = m.id) as consultationsTotal
    FROM medecins m
    GROUP BY m.id
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erreur récupération médecins:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    // Ajouter des données virtuelles pour la compatibilité avec le frontend
    const medecinsAvecDonneesVirtuelles = results.map(medecin => ({
      ...medecin,
      evaluationMoyenne: 0,
      nombreAvis: 0,
      experience: 0,
      conventionnement: 'Secteur 1',
      adresse: medecin.adresse || '',
      horaires: null,
      tarifs_consultation: 25,
      tarifs_visite: 35,
      photo_url: null,
      langues: JSON.stringify(['Français']),
      diplomes: JSON.stringify([]),
      certifications: JSON.stringify([]),
      statut: 'actif'
    }));
    
    res.json(medecinsAvecDonneesVirtuelles);
  });
});

// 🔹 Récupérer un médecin par ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT m.*, 
    (SELECT COUNT(*) FROM rendezvous WHERE medecin_id = m.id) as consultationsTotal
    FROM medecins m
    WHERE m.id = ?
    GROUP BY m.id
  `;
  
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Erreur récupération médecin:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }
    
    // Ajouter des données virtuelles pour la compatibilité avec le frontend
    const medecinAvecDonneesVirtuelles = {
      ...results[0],
      evaluationMoyenne: 0,
      nombreAvis: 0,
      experience: 0,
      conventionnement: 'Secteur 1',
      adresse: results[0].adresse || '',
      horaires: null,
      tarifs_consultation: 25,
      tarifs_visite: 35,
      photo_url: null,
      langues: JSON.stringify(['Français']),
      diplomes: JSON.stringify([]),
      certifications: JSON.stringify([]),
      statut: 'actif',
      derniereConnexion: new Date()
    };
    
    res.json(medecinAvecDonneesVirtuelles);
  });
});

// 🔹 Ajouter un nouveau médecin
router.post('/', upload.single('photo'), (req, res) => {
  const { 
    prenom, nom, specialite, numeroOrdre, telephone, email, isAdmin
  } = req.body;
  
  // Validation des champs obligatoires
  if (!prenom || !nom || !specialite || !numeroOrdre || !telephone || !email) {
    return res.status(400).json({ message: 'Veuillez remplir tous les champs obligatoires' });
  }
  
  // Préparation des données - uniquement les champs existants dans la table
  const newMedecin = {
    prenom,
    nom,
    specialite,
    numeroOrdre,
    telephone,
    email,
    isAdmin: isAdmin === 'true' || isAdmin === true ? 1 : 0
  };
  
  // Stocker la photo si elle existe, mais ne pas l'enregistrer dans la base
  const photoUrl = req.file ? `/uploads/photos/medecins/${req.file.filename}` : null;
  
  db.query('INSERT INTO medecins SET ?', newMedecin, (err, result) => {
    if (err) {
      console.error('Erreur ajout médecin:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    const medecinId = result.insertId;
    
    // Ajouter les données virtuelles pour la réponse au frontend
    const medecinAvecDonneesVirtuelles = {
      ...newMedecin,
      id: medecinId,
      message: 'Médecin ajouté avec succès',
      experience: 0,
      conventionnement: 'Secteur 1',
      adresse: '',
      horaires: null,
      tarifs_consultation: 25,
      tarifs_visite: 35,
      photo_url: photoUrl,
      langues: JSON.stringify(['Français']),
      diplomes: JSON.stringify([]),
      certifications: JSON.stringify([]),
      statut: 'actif',
      derniereConnexion: new Date()
    };
    
    res.status(201).json(medecinAvecDonneesVirtuelles);
  });
});

// 🔹 Mettre à jour un médecin
router.put('/:id', upload.single('photo'), (req, res) => {
  const { id } = req.params;
  const { 
    prenom, nom, specialite, numeroOrdre, telephone, email, isAdmin
  } = req.body;
  
  // Validation des champs obligatoires
  if (!prenom || !nom || !specialite || !numeroOrdre || !telephone || !email) {
    return res.status(400).json({ message: 'Veuillez remplir tous les champs obligatoires' });
  }
  
  // Vérifier si le médecin existe
  db.query('SELECT * FROM medecins WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Erreur vérification médecin:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }
    
    // Préparation des données - uniquement les champs existants dans la table
    const updatedMedecin = {
      prenom,
      nom,
      specialite,
      numeroOrdre,
      telephone,
      email,
      isAdmin: isAdmin === 'true' || isAdmin === true ? 1 : 0
    };
    
    // Stocker la photo si elle existe, mais ne pas l'enregistrer dans la base
    const photoUrl = req.file ? `/uploads/photos/medecins/${req.file.filename}` : null;
    
    db.query('UPDATE medecins SET ? WHERE id = ?', [updatedMedecin, id], (err, result) => {
      if (err) {
        console.error('Erreur mise à jour médecin:', err);
        return res.status(500).json({ message: 'Erreur serveur' });
      }
      
      // Ajouter les données virtuelles pour la réponse au frontend
      const medecinAvecDonneesVirtuelles = {
        ...updatedMedecin,
        id: parseInt(id),
        message: 'Médecin mis à jour avec succès',
        experience: 0,
        conventionnement: 'Secteur 1',
        adresse: '',
        horaires: null,
        tarifs_consultation: 25,
        tarifs_visite: 35,
        photo_url: photoUrl,
        langues: JSON.stringify(['Français']),
        diplomes: JSON.stringify([]),
        certifications: JSON.stringify([]),
        statut: 'actif'
      };
      
      res.json(medecinAvecDonneesVirtuelles);
    });
  });
});

// 🔹 Supprimer un médecin
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  // Vérifier si le médecin existe
  db.query('SELECT * FROM medecins WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Erreur vérification médecin:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }
    
    // Supprimer la photo si elle existe
    const medecin = results[0];
    if (medecin.photo_url) {
      const photoPath = path.join(__dirname, '..', medecin.photo_url.replace(/^\/uploads/, 'uploads'));
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }
    
    // Supprimer le médecin
    db.query('DELETE FROM medecins WHERE id = ?', [id], (err, result) => {
      if (err) {
        console.error('Erreur suppression médecin:', err);
        return res.status(500).json({ message: 'Erreur serveur' });
      }
      
      res.json({ message: 'Médecin supprimé avec succès' });
    });
  });
});

// 🔹 Récupérer les statistiques des médecins
router.get('/stats/overview', (req, res) => {
  const query = `
    SELECT 
      COUNT(*) as totalMedecins
    FROM medecins
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erreur récupération statistiques:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    // Valeurs par défaut si aucun médecin
    const stats = {
      totalMedecins: results[0]?.totalMedecins || 0,
      medecinActifs: results[0]?.totalMedecins || 0, // Tous les médecins sont considérés comme actifs
      nouveauxMedecins: 0, // Pas de colonne created_at, donc on met 0
      experienceMoyenne: 0, // Pas de colonne experience, donc on met 0
      evaluationMoyenne: 0, // À calculer si tu ajoutes une table d'avis
      totalConsultations: 0
    };
    // Compter les consultations
    db.query('SELECT COUNT(*) as totalConsultations FROM rendezvous', (err2, results2) => {
      if (!err2 && results2.length > 0) {
        stats.totalConsultations = results2[0].totalConsultations;
      }
      res.json(stats);
    });
  });
});

module.exports = router;