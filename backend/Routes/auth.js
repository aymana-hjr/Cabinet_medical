const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../db');
const { JWT_SECRET } = require('../config');

// Middleware JWT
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

// GET /api/me - infos utilisateur connecté
router.get('/me', authenticateToken, (req, res) => {
  const userId = req.user.id;
  db.query('SELECT id, nom, prenom, email, acteur, telephone FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur' });
    if (results.length === 0) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    const user = results[0];
    res.json({ user });
  });
});

// POST /api/register - inscription
router.post('/register', async (req, res) => {
  console.log('✅ Requête reçue :', req.body);

  const {
    nom, prenom, telephone, email, acteur, password,
    dateNaissance, adresse, numeroSecu, antecedents, allergies,
    specialite, numeroOrdre, poste
  } = req.body;

  // Vérification des champs communs
  if (!nom || !prenom || !telephone || !email || !acteur || !password) {
    return res.status(400).json({ message: 'Tous les champs de base sont obligatoires.' });
  }

  // Vérification des champs spécifiques au rôle
  if (acteur === 'patient') {
    if (!dateNaissance || !adresse || !numeroSecu) {
      return res.status(400).json({ message: 'Champs patient manquants.' });
    }
  } else if (acteur === 'medecin') {
    if (!specialite || !numeroOrdre) {
      return res.status(400).json({ message: 'Champs médecin manquants.' });
    }
  } else if (acteur === 'secretaire') {
    if (!poste) {
      return res.status(400).json({ message: 'Champ poste requis pour la secrétaire.' });
    }
  } else {
    return res.status(400).json({ message: 'Rôle invalide.' });
  }

  // Vérification si email existe déjà
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur (email check).' });
    if (results.length > 0) return res.status(400).json({ message: 'Email déjà utilisé.' });

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      db.query(
        'INSERT INTO users (nom, prenom, telephone, email, acteur, password) VALUES (?, ?, ?, ?, ?, ?)',
        [nom, prenom, telephone, email, acteur, hashedPassword],
        (err, result) => {
          if (err) {
            console.error('❌ Erreur insertion utilisateur :', err);
            return res.status(500).json({ message: 'Erreur lors de la création du compte.' });
          }

          const userId = result.insertId;
          console.log(`✅ Utilisateur ${acteur} créé avec ID : ${userId}`);

          // Insertion selon le rôle
          if (acteur === 'patient') {
            db.query(
              'INSERT INTO patients (id, nom, prenom, dateNaissance, telephone, email, adresse, numeroSecu, antecedents, allergies) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
              [userId, nom, prenom, dateNaissance, telephone, email, adresse, numeroSecu, antecedents, allergies],
              (err2) => {
                if (err2) {
                  console.error('❌ Erreur insertion patient :', err2);
                  
                  // Si erreur de clé dupliquée, on supprime l'utilisateur créé
                  db.query('DELETE FROM users WHERE id = ?', [userId], (deleteErr) => {
                    if (deleteErr) {
                      console.error('❌ Erreur suppression utilisateur après échec patient :', deleteErr);
                    }
                  });
                  
                  // Message d'erreur plus spécifique
                  if (err2.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Un patient avec cet ID existe déjà. Veuillez réessayer.' });
                  }
                  
                  return res.status(500).json({ message: 'Erreur lors de l\'enregistrement patient.' });
                }
                return res.json({ message: 'Compte patient créé avec succès !' });
              }
            );
          } else if (acteur === 'medecin') {
            db.query(
              'INSERT INTO medecins (id, nom, prenom, specialite, numeroOrdre, telephone, email) VALUES (?, ?, ?, ?, ?, ?, ?)',
              [userId, nom, prenom, specialite, numeroOrdre, telephone, email],
              (err2) => {
                if (err2) {
                  console.error('❌ Erreur insertion médecin :', err2);
                  
                  // Si erreur de clé dupliquée, on supprime l'utilisateur créé
                  db.query('DELETE FROM users WHERE id = ?', [userId], (deleteErr) => {
                    if (deleteErr) {
                      console.error('❌ Erreur suppression utilisateur après échec médecin :', deleteErr);
                    }
                  });
                  
                  // Message d'erreur plus spécifique
                  if (err2.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Un médecin avec cet ID existe déjà. Veuillez réessayer.' });
                  }
                  
                  return res.status(500).json({ message: 'Erreur lors de l\'enregistrement médecin.' });
                }
                return res.json({ message: 'Compte médecin créé avec succès !' });
              }
            );
          } else if (acteur === 'secretaire') {
            db.query(
              'INSERT INTO secretaires (id, nom, prenom, telephone, email, poste) VALUES (?, ?, ?, ?, ?, ?)',
              [userId, nom, prenom, telephone, email, poste],
              (err2) => {
                if (err2) {
                  console.error('❌ Erreur insertion secrétaire :', err2);
                  
                  // Si erreur de clé dupliquée, on supprime l'utilisateur créé
                  db.query('DELETE FROM users WHERE id = ?', [userId], (deleteErr) => {
                    if (deleteErr) {
                      console.error('❌ Erreur suppression utilisateur après échec secrétaire :', deleteErr);
                    }
                  });
                  
                  // Message d'erreur plus spécifique
                  if (err2.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: 'Une secrétaire avec cet ID existe déjà. Veuillez réessayer.' });
                  }
                  
                  return res.status(500).json({ message: 'Erreur lors de l\'enregistrement secrétaire.' });
                }
                return res.json({ message: 'Compte secrétaire créé avec succès !' });
              }
            );
          }
        }
      );
    } catch (err) {
      console.error('❌ Erreur de hachage :', err);
      return res.status(500).json({ message: 'Erreur serveur lors du hachage.' });
    }
  });
});

// POST /api/login - Connexion
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email et mot de passe requis.' });

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur (login).' });
    if (results.length === 0)
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      message: 'Connexion réussie !',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        acteur: user.acteur,
      },
    });
  });
});

// POST /api/change-password - Changer le mot de passe
router.post('/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  // Validation des entrées
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Mot de passe actuel et nouveau mot de passe requis' });
  }

  // Vérification de la longueur du nouveau mot de passe
  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères' });
  }

  try {
    // Récupérer l'utilisateur
    db.query('SELECT * FROM users WHERE id = ?', [userId], async (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération de l\'utilisateur:', err);
        return res.status(500).json({ message: 'Erreur serveur lors de la vérification du compte' });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      const user = results[0];

      // Vérifier le mot de passe actuel
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
      }

      // Hasher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Mettre à jour le mot de passe
      db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId], (updateErr) => {
        if (updateErr) {
          console.error('Erreur lors de la mise à jour du mot de passe:', updateErr);
          return res.status(500).json({ message: 'Erreur serveur lors de la mise à jour du mot de passe' });
        }

        return res.json({ message: 'Mot de passe modifié avec succès' });
      });
    });
  } catch (error) {
    console.error('Exception lors du changement de mot de passe:', error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
