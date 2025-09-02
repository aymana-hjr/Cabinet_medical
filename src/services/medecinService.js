import axios from 'axios';

const API_URL = '/api/secretaire/medecins';

// Récupérer tous les médecins
export const getAllMedecins = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des médecins:', error);
    throw error;
  }
};

// Récupérer un médecin par ID
export const getMedecinById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erreur lors de la récupération du médecin ${id}:`, error);
    throw error;
  }
};

// Ajouter un nouveau médecin
export const addMedecin = async (medecinData) => {
  try {
    // Si medecinData contient une photo, on doit utiliser FormData
    if (medecinData.photo instanceof File) {
      const formData = new FormData();
      
      // Ajouter tous les champs textuels
      Object.keys(medecinData).forEach(key => {
        if (key !== 'photo' && key !== 'diplomes' && key !== 'langues' && key !== 'certifications' && key !== 'tarifs') {
          formData.append(key, medecinData[key]);
        }
      });
      
      // Ajouter les champs JSON
      if (medecinData.diplomes) {
        formData.append('diplomes', JSON.stringify(medecinData.diplomes));
      }
      
      if (medecinData.langues) {
        formData.append('langues', JSON.stringify(medecinData.langues));
      }
      
      if (medecinData.certifications) {
        formData.append('certifications', JSON.stringify(medecinData.certifications));
      }
      
      if (medecinData.tarifs) {
        formData.append('tarifs', JSON.stringify(medecinData.tarifs));
      }
      
      // Ajouter la photo
      formData.append('photo', medecinData.photo);
      
      const response = await axios.post(API_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } else {
      // Pas de photo, on peut envoyer directement les données JSON
      const response = await axios.post(API_URL, medecinData);
      return response.data;
    }
  } catch (error) {
    console.error('Erreur lors de l\'ajout du médecin:', error);
    throw error;
  }
};

// Mettre à jour un médecin existant
export const updateMedecin = async (id, medecinData) => {
  try {
    // Si medecinData contient une photo, on doit utiliser FormData
    if (medecinData.photo instanceof File) {
      const formData = new FormData();
      
      // Ajouter tous les champs textuels
      Object.keys(medecinData).forEach(key => {
        if (key !== 'photo' && key !== 'diplomes' && key !== 'langues' && key !== 'certifications' && key !== 'tarifs') {
          formData.append(key, medecinData[key]);
        }
      });
      
      // Ajouter les champs JSON
      if (medecinData.diplomes) {
        formData.append('diplomes', JSON.stringify(medecinData.diplomes));
      }
      
      if (medecinData.langues) {
        formData.append('langues', JSON.stringify(medecinData.langues));
      }
      
      if (medecinData.certifications) {
        formData.append('certifications', JSON.stringify(medecinData.certifications));
      }
      
      if (medecinData.tarifs) {
        formData.append('tarifs', JSON.stringify(medecinData.tarifs));
      }
      
      // Ajouter la photo
      formData.append('photo', medecinData.photo);
      
      const response = await axios.put(`${API_URL}/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } else {
      // Pas de photo, on peut envoyer directement les données JSON
      const response = await axios.put(`${API_URL}/${id}`, medecinData);
      return response.data;
    }
  } catch (error) {
    console.error(`Erreur lors de la mise à jour du médecin ${id}:`, error);
    throw error;
  }
};

// Supprimer un médecin
export const deleteMedecin = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erreur lors de la suppression du médecin ${id}:`, error);
    throw error;
  }
};

// Récupérer les statistiques des médecins
export const getMedecinStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/stats/overview`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};