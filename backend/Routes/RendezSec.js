const express = require('express');
const router = express.Router();
const db = require('../db');
const { format } = require('date-fns');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise_pour_cabinet_medical';

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Token d\'authentification requis' });
    }

    jwt.verify(token, SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ message: 'Token invalide ou expiré' });
      }
      req.user = user;
      next();
    });
  } catch (err) {
    console.error('Erreur d\'authentification:', err);
    return res.status(500).json({ message: 'Échec de l\'authentification' });
  }
};

// GET tous les rendez-vous (formaté pour le frontend)
router.get('/rendezvous', (req, res) => {
  const sql = `
    SELECT 
      r.id,
      p.nom AS patientNom,
      p.prenom AS patientPrenom,
      p.telephone,
      p.email,
      p.dateNaissance,
      TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS age,
      p.numeroSecu,
      DATE(r.date_rdv) AS date,
      TIME(r.date_rdv) AS heure,
      r.motif,
      r.statut,
      CONCAT(m.prenom, ' ', m.nom) AS medecin,
      m.specialite
    FROM rendezvous r
    JOIN patients p ON r.patient_id = p.id
    JOIN medecins m ON r.medecin_id = m.id
    ORDER BY r.date_rdv DESC
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des rendez-vous:', err);
      return res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
    
    // Formater les résultats pour le frontend
    const formattedResults = results.map(rdv => ({
      ...rdv,
      // No conversion needed if using ENUM directly
      duree: calculateDuration(rdv.date, rdv.heure)
    }));
    
    res.json(formattedResults);
  });
});

// Route pour mettre à jour le profil de la secrétaire
router.put('/profile', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { nom, prenom, email, telephone } = req.body;
  
  // Vérifier que l'utilisateur est bien une secrétaire
  db.query('SELECT acteur FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification du rôle:', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    const user = results[0];
    if (user.acteur !== 'secretaire') {
      return res.status(403).json({ message: 'Accès non autorisé' });
    }
    
    // Mettre à jour les informations de l'utilisateur dans la table users
    db.query(
      'UPDATE users SET nom = ?, prenom = ?, email = ?, telephone = ? WHERE id = ?',
      [nom, prenom, email, telephone, userId],
      (err, result) => {
        if (err) {
          console.error('Erreur lors de la mise à jour du profil:', err);
          return res.status(500).json({ message: 'Erreur lors de la mise à jour du profil' });
        }
        
        // Vérifier si l'utilisateur existe également dans la table secretaires
        db.query('SELECT * FROM secretaires WHERE user_id = ?', [userId], (err, results) => {
          if (err) {
            console.error('Erreur lors de la vérification de la table secretaires:', err);
            return res.status(500).json({ message: 'Erreur serveur' });
          }
          
          if (results.length > 0) {
            // Mettre à jour les informations dans la table secretaires si l'utilisateur y existe
            db.query(
              'UPDATE secretaires SET nom = ?, prenom = ?, email = ?, telephone = ? WHERE user_id = ?',
              [nom, prenom, email, telephone, userId],
              (err) => {
                if (err) {
                  console.error('Erreur lors de la mise à jour de la table secretaires:', err);
                  // Ne pas retourner d'erreur car la mise à jour dans users a réussi
                }
              }
            );
          }
          
          res.json({ message: 'Profil mis à jour avec succès' });
        });
      }
    );
  });
});

// GET un rendez-vous par ID
router.get('/rendezvous/:id', (req, res) => {
  const sql = `
    SELECT 
      r.id,
      p.nom AS patientNom,
      p.prenom AS patientPrenom,
      p.telephone,
      p.email,
      p.dateNaissance,
      TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS age,
      p.numeroSecu,
      DATE(r.date_rdv) AS date,
      TIME(r.date_rdv) AS heure,
      r.motif,
      r.statut,
      CONCAT(m.prenom, ' ', m.nom) AS medecin,
      m.specialite
    FROM rendezvous r
    JOIN patients p ON r.patient_id = p.id
    JOIN medecins m ON r.medecin_id = m.id
    WHERE r.id = ?
  `;
  
  db.query(sql, [req.params.id], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération du rendez-vous:', err);
      return res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }
    
    const rdv = results[0];
    const formattedRdv = {
      ...rdv,
      duree: calculateDuration(rdv.date, rdv.heure)
    };
    
    res.json(formattedRdv);
  });
});

// POST créer un nouveau rendez-vous
router.post('/rendezvous', (req, res) => {
  const {
    patient_id,
    medecin_id,
    date_rdv,
    motif,
    statut = 'En attente'
  } = req.body;

  // Créer le rendez-vous directement avec les IDs fournis
  const insertRdvSql = `
    INSERT INTO rendezvous 
      (patient_id, medecin_id, date_rdv, motif, statut)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.query(insertRdvSql, [
    patient_id,
    medecin_id,
    date_rdv,
    motif,
    statut
  ], (insertErr, result) => {
    if (insertErr) {
      console.error('Erreur lors de la création du rendez-vous:', insertErr);
      return res.status(500).json({ 
        error: 'Erreur lors de la création du rendez-vous',
        details: insertErr.message 
      });
    }

    // Renvoyer une réponse simple avec l'ID du rendez-vous créé
    res.status(201).json({ 
      message: 'Rendez-vous créé avec succès',
      id: result.insertId
    });
  });
});

// PUT modifier un rendez-vous
router.put('/rendezvous/:id', (req, res) => {
  const rdvId = req.params.id;
  const {
    date_rdv,
    motif,
    statut,
    medecin_id
  } = req.body;

  const updateRdvSql = `
    UPDATE rendezvous
    SET 
      medecin_id = ?,
      date_rdv = ?,
      motif = ?,
      statut = ?
    WHERE id = ?
  `;
  
  db.query(updateRdvSql, [
    medecin_id,
    date_rdv,
    motif,
    statut,
    rdvId
    ], (updateErr, result) => {
      if (updateErr) {
        console.error('Erreur lors de la mise à jour du rendez-vous:', updateErr);
        return res.status(500).json({ 
          error: 'Erreur lors de la mise à jour du rendez-vous',
          details: updateErr.message 
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Rendez-vous non trouvé' });
      }

      // Récupérer le rendez-vous mis à jour pour le renvoyer au frontend
      const updatedRdvSql = `
        SELECT 
          r.id,
          p.nom AS patientNom,
          p.prenom AS patientPrenom,
          p.telephone,
          p.email,
          p.dateNaissance,
          TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS age,
          p.numeroSecu,
          DATE(r.date_rdv) AS date,
          TIME(r.date_rdv) AS heure,
          r.motif,
          r.statut,
          CONCAT(m.prenom, ' ', m.nom) AS medecin,
          m.specialite
        FROM rendezvous r
        JOIN patients p ON r.patient_id = p.id
        JOIN medecins m ON r.medecin_id = m.id
        WHERE r.id = ?
      `;
      
      db.query(updatedRdvSql, [rdvId], (rdvErr, rdvData) => {
        if (rdvErr) {
          console.error('Erreur lors de la récupération du rendez-vous mis à jour:', rdvErr);
          return res.json({ message: 'Rendez-vous mis à jour avec succès' });
        }
        
        if (rdvData.length === 0) {
          return res.json({ message: 'Rendez-vous mis à jour avec succès' });
        } else {
          const formattedRdv = {
            ...rdvData[0],
            duree: calculateDuration(rdvData[0].date, rdvData[0].heure)
          };
          
          res.json({ 
            message: 'Rendez-vous mis à jour avec succès',
            data: formattedRdv
          });
        }
      });
    });
});

// DELETE supprimer un rendez-vous
router.delete('/rendezvous/:id', (req, res) => {
  const rdvId = req.params.id;

  const sql = `DELETE FROM rendezvous WHERE id = ?`;
  db.query(sql, [rdvId], (err, result) => {
    if (err) {
      console.error('Erreur lors de la suppression du rendez-vous:', err);
      return res.status(500).json({ 
        error: 'Erreur lors de la suppression du rendez-vous',
        details: err.message 
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }

    res.json({ message: 'Rendez-vous supprimé avec succès' });
  });
});

// Fonctions utilitaires

// Mapping statuts front <-> back
const STATUS_MAP_FRONT_TO_DB = {
  'En attente': 'en_attente',
  'Confirmé': 'confirme',
  'Annulé': 'annule',
  // fallback
  'en_attente': 'en_attente',
  'confirme': 'confirme',
  'annule': 'annule'
};
const STATUS_MAP_DB_TO_FRONT = {
  'en_attente': 'En attente',
  'confirme': 'Confirmé',
  'annule': 'Annulé',
  // fallback
  'En attente': 'En attente',
  'Confirmé': 'Confirmé',
  'Annulé': 'Annulé'
};

function formatStatusForFrontend(dbStatus) {
  return STATUS_MAP_DB_TO_FRONT[dbStatus] || dbStatus;
}

function formatStatusForDatabase(frontendStatus) {
  return STATUS_MAP_FRONT_TO_DB[frontendStatus] || frontendStatus;
}

function formatUrgencyForDatabase(frontendUrgency) {
  const urgencyMap = {
    'élevée': 'Élevée',
    'normale': 'Normale',
    'faible': 'Faible'
  };
  return urgencyMap[frontendUrgency] || 'Normale';
}

// Fonction utilitaire pour calculer la durée d'un rendez-vous

function calculateDuration(date, heure) {
  // Implémentez cette fonction si la durée n'est pas stockée en base
  // Par défaut, retournez 30 minutes
  return 30;
}

module.exports = router;