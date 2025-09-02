const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration de Multer pour un stockage organisé
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // On s'assure que le patient_id est bien présent
    const patientId = req.body.patient_id;
    if (!patientId) {
        return cb(new Error("L'ID du patient est manquant"), false);
    }

    const dir = `uploads/documents/patient_${patientId}`;
    
    // Crée le dossier s'il n'existe pas
    fs.mkdirSync(dir, { recursive: true });
    
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // Nom de fichier unique pour éviter les conflits
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});



const upload = multer({ storage: storage });

// --- ROUTES API ---

// GET /api/documents - Récupérer tous les documents avec infos patients
router.get('/', (req, res) => {
  const query = `
    SELECT 
      d.*,
      p.nom as patient_nom,
      p.prenom as patient_prenom,
      p.dateNaissance as patient_dateNaissance,
      p.numeroSecu as patient_numeroSecu
    FROM documents d
    LEFT JOIN patients p ON d.patient_id = p.id
    ORDER BY d.date_upload DESC
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error("Erreur récupération documents:", err);
      return res.status(500).json({ message: "Erreur serveur" });
    }
    res.json(results);
  });
});

// GET /api/documents/patient/:patientId - Récupérer les documents d'un patient
router.get('/patient/:id', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT 
      d.*,
      p.nom as patient_nom,
      p.prenom as patient_prenom,
      p.dateNaissance as patient_dateNaissance,
      p.numeroSecu as patient_numeroSecu
    FROM documents d
    LEFT JOIN patients p ON d.patient_id = p.id
    WHERE d.patient_id = ?
    ORDER BY d.date_upload DESC
  `;
  
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error("Erreur récupération documents du patient:", err);
      return res.status(500).json({ message: "Erreur serveur" });
    }
    res.json(results);
  });
});

// GET /api/patients/:id - Récupérer un patient spécifique
router.get('/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        p.*,
        u.nom,
        u.prenom,
        u.email,
        u.telephone
      FROM patients p
      JOIN users u ON p.id = u.id
      WHERE p.id = ?
    `;
    
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error("Erreur récupération patient:", err);
        return res.status(500).json({ message: "Erreur serveur" });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ message: "Patient non trouvé" });
      }
      
      // Formater les données pour le frontend
      const patientData = {
        id: results[0].id,
        nom: results[0].nom,
        prenom: results[0].prenom,
        dateNaissance: results[0].dateNaissance,
        telephone: results[0].telephone,
        email: results[0].email,
        adresse: results[0].adresse,
        numeroSecu: results[0].numeroSecu,
        antecedents: results[0].antecedents,
        allergies: results[0].allergies,
        groupe_sanguin: results[0].groupe_sanguin,
        photo_url: results[0].photo_url
      };
      
      res.json(patientData);
    });
  } catch (error) {
    console.error("Erreur inattendue:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
});

// POST /api/documents - Uploader un nouveau document
// 'fichier_document' est le nom du champ dans le FormData du frontend
// POST /api/documents - Uploader un nouveau document
router.post('/', upload.single('fichier_document'), (req, res) => {
  const { patient_id, nom_document, type_document, source } = req.body;
  
  if (!req.file) {
    return res.status(400).json({ message: "Aucun fichier n'a été uploadé." });
  }

  // Validation des valeurs autorisées pour type_document
  const typesAutorises = ['ordonnance', 'analyse', 'imagerie', 'facture', 'autre'];
  if (!typesAutorises.includes(type_document)) {
    return res.status(400).json({ 
      message: `Type de document invalide. Types autorisés: ${typesAutorises.join(', ')}` 
    });
  }

  const chemin_fichier = req.file.path;
  const taille_fichier_ko = Math.round(req.file.size / 1024);
  
  // Définir la source en fonction du type de document
  let documentSource = source;
  if (type_document === 'ordonnance') {
    documentSource = 'Médecin';
  } else if (!documentSource) {
    documentSource = 'Patient';
  }

  db.query(
    'INSERT INTO documents (patient_id, nom_document, type_document, chemin_fichier, source, taille_fichier_ko) VALUES (?, ?, ?, ?, ?, ?)',
    [patient_id, nom_document, type_document, chemin_fichier, documentSource, taille_fichier_ko],
    (err, result) => {
      if (err) {
        console.error("Erreur insertion document:", err);
        return res.status(500).json({ message: "Erreur lors de l'enregistrement du document." });
      }
      res.status(201).json({ message: "Document uploadé avec succès!", documentId: result.insertId });
    }
  );
});

// DELETE /api/documents/:id - Supprimer un document
router.delete('/:id', (req, res) => {
    const { id } = req.params;

    // 1. Récupérer le chemin du fichier pour le supprimer du disque
    db.query('SELECT chemin_fichier FROM documents WHERE id = ?', [id], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ message: "Document non trouvé." });
        }
        
        const filePath = results[0].chemin_fichier;

        // 2. Supprimer l'entrée de la base de données D'ABORD
        db.query('DELETE FROM documents WHERE id = ?', [id], (dbErr) => {
            if (dbErr) {
                return res.status(500).json({ message: "Erreur lors de la suppression en base de données." });
            }

            // 3. Supprimer le fichier du disque ENSUITE
            fs.unlink(filePath, (unlinkErr) => {
                if (unlinkErr) {
                    // On ne bloque pas la réponse pour ça, mais on informe.
                    console.error("Erreur suppression fichier disque:", unlinkErr);
                }
                res.json({ message: "Document supprimé avec succès." });
            });
        });
    });
});

// GET /api/documents/download/:id - Télécharger un document spécifique
router.get('/download/:id', (req, res) => {
    const { id } = req.params;
    
    // Récupérer les informations du document depuis la base de données
    db.query('SELECT nom_document, chemin_fichier FROM documents WHERE id = ?', [id], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ message: "Document non trouvé." });
        }
        
        const { nom_document, chemin_fichier } = results[0];
        
        // Vérifier si le fichier existe
        if (!fs.existsSync(chemin_fichier)) {
            return res.status(404).json({ message: "Fichier non trouvé sur le serveur." });
        }
        
        // Envoyer le fichier avec le nom original
        res.download(chemin_fichier, nom_document, (err) => {
            if (err) {
                console.error("Erreur lors du téléchargement:", err);
                return res.status(500).json({ message: "Erreur lors du téléchargement du fichier." });
            }
        });
    });
});

// POST /api/documents/ordonnance - Enregistrer une ordonnance
router.post('/ordonnance', (req, res) => {
  const { patient_id, medicaments } = req.body;
  
  
  if (!patient_id || !medicaments) {
    return res.status(400).json({ message: "Données manquantes" });
  }

  // Générer un nom de fichier unique
  const nom_document = `Ordonnance_${Date.now()}.pdf`;
  const chemin_fichier = `uploads/ordonnances/${nom_document}`;
  
  // Enregistrement dans la table documents
  db.query(
    `INSERT INTO documents 
    (patient_id, nom_document, type_document, chemin_fichier, source) 
    VALUES (?, ?, 'ordonnance', ?, 'Médecin')`,
    [patient_id, nom_document, chemin_fichier],
    (err, result) => {
      if (err) {
        console.error("Erreur enregistrement ordonnance:", err);
        return res.status(500).json({ message: "Erreur serveur" });
      }
      
      
      // Enregistrer les médicaments dans une autre table si nécessaire
      saveMedicaments(result.insertId, medicaments);

      
      res.json({ 
        message: "Ordonnance enregistrée",
        documentId: result.insertId 
      });
    }
  );
});
function saveMedicaments(ordonnanceId, medicaments) {
  // 1. Trouver ou créer chaque médicament
  const promises = medicaments.map(med => {
    return new Promise((resolve, reject) => {
      // Vérifier si le médicament existe déjà
      db.query(
        `SELECT id FROM medicaments WHERE nom = ?`,
        [med.nom],
        (err, results) => {
          if (err) return reject(err);
          
          if (results.length > 0) {
            // Médicament existe déjà - faire la liaison
            const medicamentId = results[0].id;
            db.query(
              `INSERT INTO ordonnance_medicaments 
              (ordonnance_id, medicament_id, dose, duree) 
              VALUES (?, ?, ?, ?)`,
              [ordonnanceId, medicamentId, med.dose, med.duree],
              (err) => err ? reject(err) : resolve()
            );
          } else {
            // Nouveau médicament - créer puis lier
            db.query(
              `INSERT INTO medicaments (nom, description) VALUES (?, ?)`,
              [med.nom, `Dose typique: ${med.dose}`],
              (err, result) => {
                if (err) return reject(err);
                
                db.query(
                  `INSERT INTO ordonnance_medicaments 
                  (ordonnance_id, medicament_id, dose, duree) 
                  VALUES (?, ?, ?, ?)`,
                  [ordonnanceId, result.insertId, med.dose, med.duree],
                  (err) => err ? reject(err) : resolve()
                );
              }
            );
          }
        }
      );
    });
  });

  // 2. Exécuter toutes les opérations
  Promise.all(promises)
    .then(() => console.log('Tous les médicaments enregistrés'))
    .catch(err => console.error('Erreur enregistrement médicaments:', err));
}


module.exports = router;