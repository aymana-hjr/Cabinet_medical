import React, { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiSave } from 'react-icons/fi';

export default function ProfileSecretary({ user }) {
  const [profileData, setProfileData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [error, setError] = useState("");

  // Initialiser les données du formulaire avec les données de l'utilisateur
  useEffect(() => {
    if (user) {
      setProfileData({
        nom: user.nom || user.firstName || "",
        prenom: user.prenom || user.lastName || "",
        email: user.email || "",
        telephone: user.telephone || ""
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      console.log('Données envoyées:', profileData);
      console.log('Token utilisé:', token);
      
      const response = await fetch('http://localhost:5000/api/secretaire/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      
      console.log('Statut de la réponse:', response.status);
      
      if (response.ok) {
        setUpdateSuccess(true);
        setTimeout(() => {
          setUpdateSuccess(false);
        }, 3000);
      } else {
        const errorData = await response.json();
        console.error('Erreur retournée par le serveur:', errorData);
        setError(errorData.message || "Erreur lors de la mise à jour du profil");
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError("Une erreur s'est produite lors de la communication avec le serveur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ 
      width: '100%',
      maxWidth: '800px',
      padding: '32px',
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        marginBottom: '24px',
        borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        paddingBottom: '20px'
      }}>
        <div style={{ 
          width: '60px', 
          height: '60px', 
          borderRadius: '50%', 
          backgroundColor: '#3b82f6', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          marginRight: '20px',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          {user && (user.firstName || user.nom) ? (user.firstName || user.nom).charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '600', color: '#1e293b', margin: '0 0 8px 0' }}>
            Mon Profil
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', margin: 0 }}>
            Gérez vos informations personnelles
          </p>
        </div>
      </div>

      {updateSuccess && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          color: '#166534',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          border: '1px solid #dcfce7'
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" style={{ width: '20px', height: '20px', marginRight: '12px' }}>
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Profil mis à jour avec succès!
        </div>
      )}

      {error && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#fef2f2',
          borderRadius: '8px',
          color: '#991b1b',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          border: '1px solid #fee2e2'
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" style={{ width: '20px', height: '20px', marginRight: '12px' }}>
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#64748b' }}>
            Nom
          </label>
          <div style={{ position: 'relative' }}>
            <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              name="nom"
              value={profileData.nom}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.2s',
                color:'black',
              }}
              placeholder="Votre nom"
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#64748b' }}>
            Prénom
          </label>
          <div style={{ position: 'relative' }}>
            <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              name="prenom"
              value={profileData.prenom}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.2s',
                color:'black',
              }}
              placeholder="Votre prénom"
            />
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#64748b' }}>
            Email
          </label>
          <div style={{ position: 'relative' }}>
            <FiMail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="email"
              name="email"
              value={profileData.email}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.2s',
                color:'black',
              }}
              placeholder="Votre email"
            />
          </div>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#64748b' }}>
            Téléphone
          </label>
          <div style={{ position: 'relative' }}>
            <FiPhone style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="tel"
              name="telephone"
              value={profileData.telephone}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.2s',
                color:'black',
              }}
              placeholder="Votre numéro de téléphone"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.7 : 1,
              transition: 'all 0.2s',
              boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)',
            }}
          >
            <FiSave size={18} />
            {isSubmitting ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  );
}