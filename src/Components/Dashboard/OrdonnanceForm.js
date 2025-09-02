import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

const OrdonnanceForm = ({ patients, onClose, onPDFGenerated }) => {
  const [patientId, setPatientId] = useState("");
  const [medicaments, setMedicaments] = useState([
    { nom: "", dose: "", duree: "", instructions: "" }
  ]);
  const [loading, setLoading] = useState(false);

  const handleChangeMed = (idx, key, value) => {
    const newMeds = [...medicaments];
    newMeds[idx][key] = value;
    setMedicaments(newMeds);
  };

  const addMedicament = () => setMedicaments([...medicaments, { nom: "", dose: "", duree: "", instructions: "" }]);
  const removeMedicament = (idx) => setMedicaments(medicaments.filter((_, i) => i !== idx));

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!patientId) {
    alert("Veuillez sélectionner un patient");
    return;
  }
  
  // Filtrer les médicaments valides
  const medsValides = medicaments.filter(m => m.nom && m.dose && m.duree);
  if (medsValides.length === 0) {
    alert("Veuillez ajouter au moins un médicament valide");
    return;
  }

  setLoading(true);
  try {
    await onPDFGenerated({ 
      patientId, 
      medicaments: medsValides 
    });
    onClose();
  } catch (error) {
    alert(`Erreur: ${error.message}`);
  } finally {
    setLoading(false);
  }
};

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-bold mb-2 text-slate-700">Patient</label>
        <select
          value={patientId}
          onChange={e => setPatientId(e.target.value)}
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-black"
          required
        >
          <option value="">Sélectionner un patient</option>
          {patients.map(p => (
            <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-bold mb-2 text-slate-700 ">Médicaments</label>
        <div className="space-y-4">
          {medicaments.map((med, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-5">
                <label className="text-xs text-slate-500">Nom</label>
                <input 
                  type="text" 
                  placeholder="Paracétamol" 
                  value={med.nom}
                  onChange={e => handleChangeMed(idx, "nom", e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-black"
                  required
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-slate-500">Dose</label>
                <input 
                  type="text" 
                  placeholder="500mg" 
                  value={med.dose}
                  onChange={e => handleChangeMed(idx, "dose", e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-black"
                  required
                />
              </div>
              <div className="col-span-3">
                <label className="text-xs text-slate-500">Durée</label>
                <input 
                  type="text" 
                  placeholder="7 jours" 
                  value={med.duree}
                  onChange={e => handleChangeMed(idx, "duree", e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-black"
                  required
                />
              </div>
              <div className="col-span-1 flex justify-end">
                {medicaments.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => removeMedicament(idx)} 
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <button 
          type="button" 
          onClick={addMedicament} 
          className="mt-3 text-emerald-600 font-bold flex items-center text-sm"
        >
          <Plus className="w-4 h-4 mr-1" /> Ajouter un médicament
        </button>
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors duration-200 font-semibold"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Génération..." : "Générer PDF"}
        </button>
      </div>
    </form>
  );
};

export default OrdonnanceForm;