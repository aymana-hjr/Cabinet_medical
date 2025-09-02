const express = require('express');
const router = express.Router();
const db = require('../db'); // ✅ db = createConnection()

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

// 🔹 0. Récupérer tous les rendez-vous
router.get('/', (req, res) => {
  db.query(
    `SELECT r.id, r.date_rdv, r.motif, r.statut, r.urgence, r.notes,
     p.nom AS patientNom, p.prenom AS patientPrenom, p.telephone, p.email, p.dateNaissance, p.numeroSecu,
     TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS age,
     CONCAT(m.prenom, ' ', m.nom) AS medecin, m.specialite
     FROM rendezvous r
     JOIN patients p ON r.patient_id = p.id
     JOIN medecins m ON r.medecin_id = m.id
     ORDER BY r.date_rdv DESC`,
    (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération des rendez-vous :', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      // Formater les résultats pour le frontend
      const formattedResults = results.map(rdv => ({
        ...rdv,
        date: rdv.date_rdv ? new Date(rdv.date_rdv).toISOString().split('T')[0] : null,
        heure: rdv.date_rdv ? new Date(rdv.date_rdv).toISOString().split('T')[1].substring(0, 5) : null,
        duree: 30 // Valeur par défaut
      }));
      
      res.json(formattedResults);
    }
  );
});

// 🔹 1. Récupérer les rendez-vous d'un patient
router.get('/patient/:patientId', (req, res) => {
  const { patientId } = req.params;

  db.query(
    `SELECT r.id, r.date_rdv, r.motif, r.statut, m.nom AS medecinNom
     FROM rendezvous r
     JOIN medecins m ON r.medecin_id = m.id
     WHERE r.patient_id = ?
     ORDER BY r.date_rdv DESC`,
    [patientId],
    (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération des rendez-vous :', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json(results);
    }
  );
});

// 🔹 2. Prendre un rendez-vous
router.post('/', (req, res) => {
  const { patient_id, medecin_id, date_rdv, motif } = req.body;

  db.query(
    `INSERT INTO rendezvous (patient_id, medecin_id, date_rdv, motif)
     VALUES (?, ?, ?, ?)`,
    [patient_id, medecin_id, date_rdv, motif],
    (err, result) => {
      if (err) {
        console.error('Erreur lors de la création du rendez-vous :', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.status(201).json({ message: 'Rendez-vous créé' });
    }
  );
});

// 🔹 3. Annuler un rendez-vous
router.put('/annuler/:id', (req, res) => {
  const { id } = req.params;

  db.query(
    `UPDATE rendezvous SET statut = 'Annulé' WHERE id = ?`,
    [id],
    (err, result) => {
      if (err) {
        console.error('Erreur lors de l’annulation :', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      res.json({ message: 'Rendez-vous annulé' });
    }
  );
});

// Confirmer un rendez-vous
router.put('/confirmer/:id', (req, res) => {
  const { id } = req.params;

  // Récupérer le rendez-vous à confirmer
  db.query(
    `SELECT * FROM rendezvous WHERE id = ?`,
    [id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ message: "Rendez-vous introuvable" });
      }
      const rdv = results[0];

      // Vérifier si un autre rendez-vous est déjà confirmé pour ce médecin à ce créneau
      db.query(
        `SELECT * FROM rendezvous WHERE medecin_id = ? AND date_rdv = ? AND statut = 'Confirmé'`,
        [rdv.medecin_id, rdv.date_rdv],
        (err2, results2) => {
          if (err2) {
            return res.status(500).json({ message: "Erreur lors de la confirmation" });
          }
          if (results2.length > 0) {
            return res.status(409).json({ message: "Ce créneau est déjà confirmé pour ce médecin." });
          }

          // Confirmer le rendez-vous
          db.query(
            `UPDATE rendezvous SET statut = 'Confirmé' WHERE id = ?`,
            [id],
            (err3, result3) => {
              if (err3) {
                return res.status(500).json({ message: "Erreur lors de la confirmation" });
              }
              res.json({ message: "Rendez-vous confirmé" });
            }
          );
        }
      );
    }
  );
});

// Obtenir les créneaux confirmés d'un médecin
router.get('/medecin/:medecinId/indisponibles', (req, res) => {
  const { medecinId } = req.params;
  db.query(
    `SELECT date_rdv FROM rendezvous WHERE medecin_id = ? AND statut = 'Confirmé'`,
    [medecinId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Erreur serveur" });
      }
      res.json(results.map(r => r.date_rdv));
    }
  );
});

// Supprimer un rendez-vous
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query(
    'DELETE FROM rendezvous WHERE id = ?',
    [id],
    (err, result) => {
      if (err) {
        console.error('Erreur lors de la suppression du rendez-vous:', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Rendez-vous non trouvé' });
      }
      
      res.json({ message: 'Rendez-vous supprimé avec succès' });
    }
  );
});

module.exports = router;
