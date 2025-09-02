// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 5000;

// Connexion MySQL
const db = require('./db'); // PAS DE mysql2 ici !

// ✅ Tester la connexion une fois au démarrage
db.query('SELECT 1', (err, results) => {
  if (err) {
    console.error('❌ Erreur de connexion à MySQL :', err.message);
  } else {
    console.log('✅ Connexion à MySQL réussie !');
  }
});

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

app.use('/uploads', express.static('uploads'));

// Routes
const authRoutes = require('./Routes/auth');
const medecinsRoutes = require('./Routes/medecins');
const rendezvousRoutes = require('./Routes/rendezvous');
const dossiersMedicauxRoutes = require('./Routes/dossiersMedicaux');
const messagesRoutes = require('./Routes/messages');
const documentsRoutes = require('./Routes/documents'); // Importer les routes de documents
const profilPatientRoutes = require('./Routes/profilPatient');
const statisticsRoutes = require('./Routes/statistics');
const patientsRoutes = require('./Routes/patients');
const dashboardRoutes = require('./Routes/dashboard');
const messagesAdminRouter = require('./Routes/messagesAdmin');
const contactsRoutes = require('./Routes/contacts');
const rendezSecRoutes = require('./Routes/RendezSec'); // Assurez-vous que le nom du fichier correspond exactement
const medecinsSecRoutes = require('./Routes/MedecinsSEc'); // Importer les routes de médecins pour la secrétaire
const messageSecRoutes = require('./Routes/messageSec');






app.use('/api', authRoutes);
app.use('/api/medecins', medecinsRoutes);
app.use('/api/rendezvous', rendezvousRoutes);
app.use('/api/dossiers-medicaux', dossiersMedicauxRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/documents', documentsRoutes); // Utiliser les routes de documents
app.use('/api/profil-patient', profilPatientRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messagesAdmin', messagesAdminRouter);
app.use('/api/contacts', contactsRoutes);
app.use('/api/secretaire', rendezSecRoutes);
app.use('/api/secretaire/medecins', medecinsSecRoutes);
app.use('/api/medecins', medecinsSecRoutes); // Utiliser les routes de médecins pour la secrétaire
app.use('/api/messageSec', messageSecRoutes); // Changé de '/api/messages' à '/api/messageSec'

// Servir les fichiers statiques des documents
// Permet d'accéder aux fichiers via une URL comme http://localhost:5000/uploads/documents/patient_11/mon_fichier.pdf
app.use('/uploads/documents', express.static('uploads/documents'));
app.use('/uploads/photos', express.static('uploads/photos'));


// Services médicaux
app.get('/api/services', (req, res) => {
  db.query('SELECT * FROM medical_services', (err, results) => {
    if (err) {
      res.status(500).json({ message: 'Erreur lors de la récupération des services médicaux' });
    } else {
      res.json(results);
    }
  });
});

// Contact
app.post('/api/contact', (req, res) => {
  const { nom, telephone, email, sujet, message } = req.body;
  if (!nom || !email || !sujet || !message) {
    return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
  }

  db.query(
    'INSERT INTO contact_messages (nom, telephone, email, sujet, message) VALUES (?, ?, ?, ?, ?)',
    [nom, telephone, email, sujet, message],
    (err, result) => {
      if (err) {
        console.error('Erreur SQL:', err);
        return res.status(500).json({ message: "Erreur lors de l'envoi du message." });
      }
      res.json({ message: 'Message envoyé avec succès !' });
    }
  );
});

// Lancement
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend démarré sur http://0.0.0.0:${PORT}`);
});
