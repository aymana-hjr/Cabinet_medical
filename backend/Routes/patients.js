const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware pour vérifier l'authentification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  // Ici vous pouvez ajouter la vérification JWT si nécessaire
  // Pour l'instant, on passe simplement
  next();
};



// Route pour récupérer tous les patients
router.get('/', authenticateToken, (req, res) => {
  // Récupérer tous les patients avec une requête simple d'abord
  db.query('SELECT * FROM patients ORDER BY nom, prenom', (err, patients) => {
    if (err) {
      console.error('Erreur lors de la récupération des patients:', err);
      return res.status(500).json({ message: 'Erreur lors de la récupération des patients' });
    }

    // Si pas de patients, retourner un tableau vide
    if (!patients || patients.length === 0) {
      return res.json([]);
    }

    // Pour chaque patient, récupérer les statistiques des RDV
    let processedPatients = 0;
    const patientsWithStats = [];

    patients.forEach((patient) => {
      db.query(`
        SELECT 
          COUNT(*) as nombre_rdv,
          COUNT(CASE WHEN statut = 'Confirmé' THEN 1 END) as rdv_confirmes
        FROM rendezvous 
        WHERE patient_id = ?
      `, [patient.id], (rdvErr, rdvStats) => {
        if (rdvErr) {
          console.error('Erreur RDV stats:', rdvErr);
          // En cas d'erreur, on met des valeurs par défaut
          patientsWithStats.push({
            ...patient,
            nombre_rdv: 0,
            rdv_confirmes: 0
          });
        } else {
          patientsWithStats.push({
            ...patient,
            nombre_rdv: rdvStats[0].nombre_rdv,
            rdv_confirmes: rdvStats[0].rdv_confirmes
          });
        }

        processedPatients++;
        if (processedPatients === patients.length) {
          res.json(patientsWithStats);
        }
      });
    });
  });
});

// Route simple pour récupérer tous les patients (sans authentification)
router.get('/simple', (req, res) => {
  db.query('SELECT id, nom, prenom FROM patients ORDER BY nom, prenom', (err, patients) => {
    if (err) {
      console.error('Erreur lors de la récupération des patients:', err);
      return res.status(500).json({ message: 'Erreur lors de la récupération des patients' });
    }
    res.json(patients || []);
  });
});

// Route pour récupérer un patient par ID
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  // Récupérer le patient
  db.query('SELECT * FROM patients WHERE id = ?', [id], (err, patients) => {
    if (err) {
      console.error('Erreur lors de la récupération du patient:', err);
      return res.status(500).json({ message: 'Erreur lors de la récupération du patient' });
    }

    if (patients.length === 0) {
      return res.status(404).json({ message: 'Patient non trouvé' });
    }

    const patient = patients[0];

    // Récupérer les statistiques des RDV
    db.query(`
      SELECT 
        COUNT(*) as nombre_rdv,
        COUNT(CASE WHEN statut = 'Confirmé' THEN 1 END) as rdv_confirmes
      FROM rendezvous 
      WHERE patient_id = ?
    `, [id], (rdvErr, rdvStats) => {
      if (rdvErr) {
        console.error('Erreur RDV stats:', rdvErr);
        return res.status(500).json({ message: 'Erreur lors de la récupération des statistiques RDV' });
      }

      const patientWithStats = {
        ...patient,
        nombre_rdv: rdvStats[0].nombre_rdv,
        rdv_confirmes: rdvStats[0].rdv_confirmes
      };

      res.json(patientWithStats);
    });
  });
});


router.post('/', authenticateToken, (req, res) => {
  let { nom, prenom, dateNaissance, telephone, email, adresse, numeroSecu, antecedents, allergies, groupe_sanguin, photo_url } = req.body;

  if (!nom || !prenom) {
    return res.status(400).json({ message: 'Le nom et le prénom sont obligatoires' });
  }

  // Conversion de la date au format YYYY-MM-DD si elle existe
  if (dateNaissance) {
    dateNaissance = dateNaissance.split('T')[0];
  }

  // Trouver le prochain id disponible
  db.query('SELECT MAX(id) as maxId FROM patients', (err, result) => {
    if (err) {
      console.error('Erreur lors de la récupération du max id:', err);
      return res.status(500).json({ message: 'Erreur lors de la création du patient', error: err.message });
    }
    const nextId = (result[0].maxId || 0) + 1;

    db.query(`
      INSERT INTO patients (id, nom, prenom, dateNaissance, telephone, email, adresse, numeroSecu, antecedents, allergies, groupe_sanguin, photo_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      nextId,
      nom,
      prenom,
      dateNaissance || null,
      telephone || null,
      email || null,
      adresse || null,
      numeroSecu || null,
      antecedents || null,
      allergies || null,
      groupe_sanguin || null,
      photo_url || null
    ], (err, result) => {
      if (err) {
        console.error('Erreur lors de la création du patient:', err);
        return res.status(500).json({ message: 'Erreur lors de la création du patient', error: err.message });
      }
      res.status(201).json({ 
        message: 'Patient créé avec succès',
        id: nextId
      });
    });
  });
});


// Route pour mettre à jour un patient

router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  let { nom, prenom, dateNaissance, telephone, email, adresse, numeroSecu, antecedents, allergies, groupe_sanguin, photo_url } = req.body;

  // Conversion de la date au format YYYY-MM-DD si elle existe
  if (dateNaissance) {
    dateNaissance = dateNaissance.split('T')[0];
  }

  if (!nom || !prenom) {
    return res.status(400).json({ message: 'Le nom et le prénom sont obligatoires' });
  }

  db.query(`
    UPDATE patients 
    SET nom = ?, prenom = ?, dateNaissance = ?, telephone = ?, email = ?, adresse = ?, numeroSecu = ?, antecedents = ?, allergies = ?, groupe_sanguin = ?, photo_url = ?
    WHERE id = ?
  `, [
    nom,
    prenom,
    dateNaissance || null,
    telephone || null,
    email || null,
    adresse || null,
    numeroSecu || null,
    antecedents || null,
    allergies || null,
    groupe_sanguin || null,
    photo_url || null,
    id
  ], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour du patient:', err);
      return res.status(500).json({ message: 'Erreur lors de la mise à jour du patient', error: err.message });
    }
    res.json({ message: 'Patient mis à jour avec succès' });
  });
});


// Route pour supprimer un patient
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM patients WHERE id = ?', [id], (err) => {
    if (err) {
      console.error('Erreur lors de la suppression du patient:', err);
      return res.status(500).json({ message: 'Erreur lors de la suppression du patient' });
    }

    res.json({ message: 'Patient supprimé avec succès' });
  });
});

// Récupérer le dossier médical d'un patient
router.get('/:id/dossiers-medicaux', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.query(
    `SELECT * FROM dossiers_medicaux WHERE patient_id = ? ORDER BY date_consultation DESC`,
    [id],
    (err, dossiers) => {
      if (err) {
        return res.status(500).json({ message: "Erreur lors de la récupération du dossier médical", error: err.message });
      }
      res.json(dossiers);
    }
  );
});
// Récupérer les prochains rendez-vous d'un patient
router.get('/:id/rendezvous-a-venir', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.query(
    `SELECT r.*, m.nom AS medecin_nom, m.prenom AS medecin_prenom
     FROM rendezvous r
     JOIN medecins m ON r.medecin_id = m.id
     WHERE r.patient_id = ? AND r.date_rdv > NOW() AND r.statut != 'Annulé'
     ORDER BY r.date_rdv ASC
     LIMIT 1`,
    [id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: "Erreur lors de la récupération du prochain rendez-vous", error: err.message });
      }
      res.json(rows);
    }
  );
});

module.exports = router; 