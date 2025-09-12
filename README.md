# 🏥 Projet Gestion Cabinet Médical

Application web complète pour la gestion d’un cabinet médical, développée avec **React.js** (Frontend), **Node.js / Express** (Backend) et **MySQL** (Base de données).  
Elle permet aux **patients**, **médecins** et **secrétaires** de créer un compte, gérer les rendez-vous, accéder aux dossiers médicaux et échanger via la messagerie interne.

---

## 🚀 Fonctionnalités principales

- 🔐 Authentification & Autorisation (JWT)
- 👨‍⚕️ Gestion des patients, médecins et secrétaires
- 📅 Prise et gestion de rendez-vous
- 📂 Accès aux dossiers médicaux et ordonnances
- 💬 Système de messagerie interne
- ⚙️ Gestion du profil utilisateur

---

## 📦 Installation & Configuration

1️⃣ Cloner le projet
```bash
git clone https://github.com/aymana-hjr/Cabinet_medical.git
cd Cabinet_medical

2️⃣ Installer les dépendances
# Backend
cd backend
npm install

# Frontend
cd ..
npm install

3️⃣ Base de données MySQL

Créez une base de données cabinet_medical dans MySQL.
Importez vos tables et données (ex : database.sql si disponible).
Configurez la connexion dans backend/config.env :
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_password_mysql
DB_NAME=cabinet_medical
DB_PORT=3306

PORT=5000
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=votre_secret_jwt_super_securise_pour_cabinet_medical

4️⃣ Configuration du Frontend

Dans le fichier .env:
REACT_APP_API_URL=https://TON-BACKEND.onrender.com

▶️ Lancer le projet
Backend (Node.js + Express):
```bash
cd backend
npx nodemon server.js

Frontend (React.js):
npm run dev

Le backend tourne par défaut sur http://localhost:5000
Le frontend tourne par défaut sur http://localhost:3000


⚡ Technologies utilisées:
Frontend : React.js, Axios, React Router
Backend : Node.js, Express.js, JWT, bcrypt
Base de données : MySQL
Outils : Nodemon, dotenv, CORS

🔒 Sécurité:
Authentification sécurisée avec JWT
Hashage des mots de passe avec bcrypt
Protection des routes côté backend
CORS configuré pour limiter les origines

📂 Structure du projet
projet-cabinet-medical/
│── backend/        # Code backend (Node.js / Express)
│   ├── config.env  # Config DB + JWT
│   ├── server.js   # Point d'entrée serveur
│   └── ...
│
│
│
│
└── src/
│   ├── Components/  # Point d'entrée serveur
│   └── ...
└──.env
│
│
└── package.json
│
│
└── package-lock.json
