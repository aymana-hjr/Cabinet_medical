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

// GET /api/statistics - Récupérer toutes les statistiques
router.get('/', async (req, res) => {
  try {
    // Compter les patients
    const patientsCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM patients', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    // Compter les rendez-vous
    const appointmentsCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM rendezvous', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    // Compter les messages non lus
    const unreadMessagesCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM messages WHERE est_lu = 0', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    // Compter les documents
    const documentsCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM documents', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    // Compter les médicaments (si la table existe)
    const medicationsCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM medicaments', (err, results) => {
        if (err) resolve(0); // Si la table n'existe pas, retourner 0
        else resolve(results[0].count);
      });
    });

    res.json({
      patients: patientsCount,
      appointments: appointmentsCount,
      unreadMessages: unreadMessagesCount,
      documents: documentsCount,
      medications: medicationsCount
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/statistics/dashboard - Récupérer les statistiques pour le dashboard
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    // Compter les patients
    const patientsCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM patients', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    // Compter les rendez-vous d'aujourd'hui
    const todayAppointmentsCount = await new Promise((resolve, reject) => {
      db.query(
        'SELECT COUNT(*) as count FROM rendezvous WHERE DATE(date_rdv) = CURDATE()',
        (err, results) => {
          if (err) reject(err);
          else resolve(results[0].count);
        }
      );
    });

    // Compter les messages non lus
    const unreadMessagesCount = await new Promise((resolve, reject) => {
      db.query('SELECT COUNT(*) as count FROM messages WHERE est_lu = 0', (err, results) => {
        if (err) reject(err);
        else resolve(results[0].count);
      });
    });

    res.json({
      totalPatients: patientsCount,
      todayAppointments: todayAppointmentsCount,
      unreadMessages: unreadMessagesCount
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques du dashboard:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;