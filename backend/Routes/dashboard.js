const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'votre_secret';

// Improved authentication middleware
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Authorization token required' });
    }

    jwt.verify(token, SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid or expired token' });
      }
      req.user = user;
      next();
    });
  } catch (err) {
    console.error('Authentication error:', err);
    return res.status(500).json({ message: 'Authentication failed' });
  }
};

// Fixed /derniers-patients route
router.get('/derniers-patients', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id, 
        p.nom, 
        p.prenom, 
        TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS age, 
        p.telephone,
        p.email,
        p.adresse,
        p.photo_url
      FROM patients p
      ORDER BY p.id DESC
      LIMIT 10
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ 
          success: false,
          message: 'Database query failed',
          error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
      }
      
      res.json({
        success: true,
        data: results
      });
    });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error'
    });
  }
});

// Fixed /prochains-rendezvous route
router.get('/prochains-rendezvous', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        r.id, 
        r.date_rdv, 
        r.motif, 
        r.statut,
        p.id AS patient_id,
        p.nom AS patient_nom, 
        p.prenom AS patient_prenom, 
        TIMESTAMPDIFF(YEAR, p.dateNaissance, CURDATE()) AS patient_age, 
        p.telephone AS patient_telephone,
        p.photo_url AS patient_photo,
        m.id AS medecin_id,
        m.nom AS medecin_nom, 
        m.prenom AS medecin_prenom, 
        m.specialite
      FROM rendezvous r
      JOIN patients p ON r.patient_id = p.id
      JOIN medecins m ON r.medecin_id = m.id
      WHERE r.date_rdv >= NOW() AND r.statut != 'Annulé'
      ORDER BY r.date_rdv ASC
      LIMIT 10
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ 
          success: false,
          message: 'Database query failed',
          error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
      }

      const formattedResults = results.map(rdv => ({
        ...rdv,
        date_rdv: new Date(rdv.date_rdv).toISOString()
      }));
      
      res.json({
        success: true,
        data: formattedResults
      });
    });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;