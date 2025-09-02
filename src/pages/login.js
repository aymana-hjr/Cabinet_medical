import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './login.module.css';
import { FaFacebookF, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';

export default function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpData, setSignUpData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    acteur: '',
    password: '',
    confirmPassword: '',
    // Champs patient
    dateNaissance: '',
    adresse: '',
    numeroSecu: '',
    antecedents: '',
    allergies: '',
    // Champs medecin
    specialite: '',
    numeroOrdre: '',
    // Champs secretaire
    poste: '',
  });
  const [signUpMessage, setSignUpMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [showLoginToast, setShowLoginToast] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginMessage, setLoginMessage] = useState('');

  const handleSignUpChange = (e) => {
    setSignUpData({ ...signUpData, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setSignUpMessage('');

    // Check password match
    if (signUpData.password !== signUpData.confirmPassword) {
      setSignUpMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    // Validation champs obligatoires généraux
    if (
      !signUpData.nom ||
      !signUpData.prenom ||
      !signUpData.telephone ||
      !signUpData.email ||
      !signUpData.acteur ||
      !signUpData.password
    ) {
      setSignUpMessage('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    // Validation champs selon rôle
    if (signUpData.acteur === 'patient') {
      if (!signUpData.dateNaissance || !signUpData.adresse || !signUpData.numeroSecu) {
        setSignUpMessage('Veuillez remplir tous les champs spécifiques au patient.');
        return;
      }
    } else if (signUpData.acteur === 'medecin') {
      if (!signUpData.specialite || !signUpData.numeroOrdre) {
        setSignUpMessage('Veuillez remplir tous les champs spécifiques au médecin.');
        return;
      }
    } else if (signUpData.acteur === 'secretaire') {
      if (!signUpData.poste) {
        setSignUpMessage('Veuillez remplir le poste de la secrétaire.');
        return;
      }
    }

    // Préparation des données à envoyer (sans confirmPassword)
    const toSend = { ...signUpData };
    delete toSend.confirmPassword;

    try {
      const res = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toSend),
      });
      const data = await res.json();

      if (res.ok) {
        setSignUpMessage('Inscription réussie !');
        setSignUpData({
          nom: '', prenom: '', telephone: '', email: '', acteur: '',
          password: '', confirmPassword: '',
          dateNaissance: '', adresse: '', numeroSecu: '',
          antecedents: '', allergies: '',
          specialite: '', numeroOrdre: '', poste: '',
        });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
      } else {
        setSignUpMessage(data.message || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      setSignUpMessage('Erreur serveur');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        setLoginMessage('Connexion réussie !');
        setShowLoginToast(true);
        setTimeout(() => {
          setShowLoginToast(false);
          // Redirection selon le rôle
          if (data.user.acteur === 'patient') {
            navigate('/dashboard-patient');
          } else if (data.user.acteur === 'secretaire') {
            navigate('/dashboard-secretary');
          } else {
            navigate('/dashboard');
          }
        }, 2000);
        setLoginData({ email: '', password: '' });
      } else {
        setLoginMessage(data.message || 'Erreur lors de la connexion');
      }
    } catch (err) {
      setLoginMessage('Erreur serveur');
    }
  };

  const backgroundStyle = {
    width: '100vw',
    height: '100vh',
    background: "linear-gradient(135deg, rgba(161,196,253,0.7), rgba(194,233,251,0.7)), url('/cabinet.webp') center/cover no-repeat",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div style={backgroundStyle}>
      <div className={`${styles['login-card']} ${isSignUp ? styles['right-panel-active'] : ''}`}>
        {/* Formulaire connexion */}
        <div className={`${styles['login-form-container']} ${styles['sign-in-container']}`}>
          <form onSubmit={handleLogin}>
            <h1>Connexion</h1>
            <div className={styles['social-container']}>
              <a href="#" className={styles.social} title="Se connecter avec X"><FaXTwitter /></a>
              <a href="#" className={styles.social} title="Se connecter avec Facebook"><FaFacebookF /></a>
              <a href="#" className={styles.social} title="Se connecter avec LinkedIn"><FaLinkedinIn /></a>
            </div>
            <span>Ou utilisez votre compte email</span>
            <input
              type="email"
              name="email"
              placeholder="Email"
              className={styles.input}
              value={loginData.email}
              onChange={handleLoginChange}
            />
            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              className={styles.input}
              value={loginData.password}
              onChange={handleLoginChange}
            />
            <a href="#" className={styles.forgot}>Mot de passe oublié ?</a>
            <button type="submit" className={styles.button}>Se connecter</button>
            {loginMessage && (
              <div
                className={styles['success-message']}
                style={{ color: loginMessage.includes('réussie') ? 'green' : 'red', marginTop: 8 }}
              >
                {loginMessage}
              </div>
            )}
          </form>
        </div>

        {/* Formulaire inscription */}
        <div className={`${styles['login-form-container']} ${styles['sign-up-container']}`}>
          <form onSubmit={handleSignUp}>
            <h1>Créer un compte</h1>
            <div className={styles['social-container']}>
              <a href="#" className={styles.social} title="S'inscrire avec X"><FaXTwitter /></a>
              <a href="#" className={styles.social} title="S'inscrire avec Facebook"><FaFacebookF /></a>
              <a href="#" className={styles.social} title="S'inscrire avec LinkedIn"><FaLinkedinIn /></a>
            </div>
            <span>Ou utilisez votre email pour vous inscrire</span>
            <input
              type="text"
              name="nom"
              placeholder="Nom"
              className={styles.input}
              value={signUpData.nom}
              onChange={handleSignUpChange}
            />
            <input
              type="text"
              name="prenom"
              placeholder="Prénom"
              className={styles.input}
              value={signUpData.prenom}
              onChange={handleSignUpChange}
            />
            <input
              type="text"
              name="telephone"
              placeholder="Téléphone"
              className={styles.input}
              value={signUpData.telephone}
              onChange={handleSignUpChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              className={styles.input}
              value={signUpData.email}
              onChange={handleSignUpChange}
            />
            <select
              name="acteur"
              value={signUpData.acteur}
              onChange={handleSignUpChange}
              className={styles.input}
            >
              <option value="">Choisir un rôle</option>
              <option value="patient">Patient</option>
              <option value="medecin">Médecin</option>
              <option value="secretaire">Secrétaire</option>
            </select>

            {/* Champs spécifiques selon rôle */}
            {signUpData.acteur === 'patient' && (
              <div className={styles['role-extra-fields']}>
                <input
                  type="date"
                  name="dateNaissance"
                  placeholder="Date de naissance"
                  value={signUpData.dateNaissance}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
                <input
                  type="text"
                  name="adresse"
                  placeholder="Adresse"
                  value={signUpData.adresse}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
                <input
                  type="text"
                  name="numeroSecu"
                  placeholder="Numéro Sécurité Sociale"
                  value={signUpData.numeroSecu}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
                <input
                  type="text"
                  name="antecedents"
                  placeholder="Antécédents"
                  value={signUpData.antecedents}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
                <input
                  type="text"
                  name="allergies"
                  placeholder="Allergies"
                  value={signUpData.allergies}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
              </div>
            )}

            {signUpData.acteur === 'medecin' && (
              <div className={styles['role-extra-fields']}>
                <input
                  type="text"
                  name="specialite"
                  placeholder="Spécialité"
                  value={signUpData.specialite}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
                <input
                  type="text"
                  name="numeroOrdre"
                  placeholder="Numéro d’Ordre"
                  value={signUpData.numeroOrdre}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
              </div>
            )}

            {signUpData.acteur === 'secretaire' && (
              <div className={styles['role-extra-fields']}>
                <input
                  type="text"
                  name="poste"
                  placeholder="Poste"
                  value={signUpData.poste}
                  onChange={handleSignUpChange}
                  className={styles.input}
                />
              </div>
            )}

            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={signUpData.password}
              onChange={handleSignUpChange}
              className={styles.input}
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirmer le mot de passe"
              value={signUpData.confirmPassword}
              onChange={handleSignUpChange}
              className={styles.input}
            />
            <button type="submit" className={styles.button}>S'inscrire</button>

            {signUpMessage && (
              <div className={styles['success-message']} style={{ color: 'green', marginTop: 8 }}>
                {signUpMessage}
              </div>
            )}
          </form>
        </div>

        {/* Overlay avec boutons de switch */}
        <div className={styles['overlay-container']}>
          <div className={styles.overlay}>
            <div className={`${styles['overlay-panel']} ${styles['overlay-left']}`}>
              <h1>Heureux de vous revoir !</h1>
              <span className={styles.subtitle}>Accédez à votre espace patient sécurisé.</span>
              <p>Pour rester connecté à votre santé, connectez-vous avec vos identifiants personnels.</p>
              <button className={styles.ghost} onClick={() => setIsSignUp(false)}>Connexion</button>
            </div>
            <div className={`${styles['overlay-panel']} ${styles['overlay-right']}`}>
              <h1>Nouveau chez CabinetPro&nbsp;?</h1>
              <span className={styles.subtitle}>Rejoignez notre communauté de patients.</span>
              <p>Profitez d’un espace sécurisé pour gérer vos rendez-vous et accéder à vos dossiers médicaux.</p>
              <button className={styles.ghost} onClick={() => setIsSignUp(true)}>Créer un compte</button>
            </div>
          </div>
        </div>
      </div>

      {/* Toasts */}
      {showToast && (
        <div className={styles.toastSuccess}>
          Inscription réussie ! Vos informations ont bien été enregistrées.
        </div>
      )}
      {showLoginToast && (
        <div className={styles.toastSuccess}>
          Connexion réussie ! Bienvenue dans votre espace patient.
        </div>
      )}
    </div>
  );
}
