import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import { ToastContainer, toast } from "react-toastify";
import { Calendar, X, Plus, User, Clock, CheckCircle, XCircle, Loader2, Stethoscope, CalendarDays, FileText, Check } from "lucide-react";

export default function MesRendezVous() {
  // TOUS les hooks doivent être ici, à l'intérieur du composant
  const [medecins, setMedecins] = useState([]);
  const [rendezVous, setRendezVous] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newRdv, setNewRdv] = useState({
    medecinId: "",
    date: null,
    motif: "",
  });
  const [adding, setAdding] = useState(false);
  const [confirming, setConfirming] = useState(null); // ID du rendez-vous en cours de confirmation
  const [filtreStatut, setFiltreStatut] = useState("Tous");
  const [indisponibles, setIndisponibles] = useState([]);

  // Charger les médecins
  useEffect(() => {
    fetch("http://localhost:5000/api/medecins")
      .then((res) => res.json())
      .then((data) => setMedecins(data))
      .catch(() => toast.error("Erreur lors du chargement des médecins"));
  }, []);

  // Charger les créneaux confirmés pour le médecin sélectionné
  useEffect(() => {
    if (!newRdv.medecinId) {
      setIndisponibles([]);
      return;
    }
    fetch(`http://localhost:5000/api/rendezvous/medecin/${newRdv.medecinId}/indisponibles`)
      .then(res => res.json())
      .then(data => {
        setIndisponibles(data.map(dateStr => new Date(dateStr)));
      })
      .catch(() => setIndisponibles([]));
  }, [newRdv.medecinId]);

  const STATUS_COLORS = {
    "En attente": "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 border border-amber-200",
    "Confirmé": "bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 border border-emerald-200",
    "Annulé": "bg-gradient-to-r from-rose-100 to-red-100 text-rose-800 border border-rose-200",
  };

  // Récupérer l'id du patient connecté
  const patientId = JSON.parse(localStorage.getItem("user"))?.id;

  // Fonction pour rafraîchir la liste des rendez-vous
  const refreshRendezVous = () => {
    if (!patientId) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/rendezvous/patient/${patientId}`)
      .then(res => res.json())
      .then(data => {
        setRendezVous(data.map(rdv => ({
          ...rdv,
          date: new Date(rdv.date_rdv),
        })));
        setLoading(false);
      })
      .catch(() => {
        toast.error("Erreur lors du chargement des rendez-vous");
        setLoading(false);
      });
  };

  // Récupération des rendez-vous depuis l'API
  useEffect(() => {
    refreshRendezVous();
  }, [patientId]);

  // Séparation à venir / passés
  const now = new Date();
  const rdvAvenir = rendezVous.filter(
    (rdv) => rdv.date > now && (filtreStatut === "Tous" || rdv.statut === filtreStatut)
  );
  const rdvPasses = rendezVous.filter(
    (rdv) => rdv.date <= now && (filtreStatut === "Tous" || rdv.statut === filtreStatut)
  );

  // Ajout d'un rendez-vous (API)
  const handleAddRdv = async (e) => {
    e.preventDefault();
    if (!newRdv.medecinId || !newRdv.date || !newRdv.motif) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch('http://localhost:5000/api/rendezvous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patientId,
          medecin_id: newRdv.medecinId,
          date_rdv: newRdv.date.toISOString().slice(0, 19).replace('T', ' '),
          motif: newRdv.motif,
        })
      });
      const data = await res.json();
      if (!res.ok) {
        // Affiche le message d’erreur du backend
        toast.error(data.error || "Erreur lors de la prise de rendez-vous");
        setAdding(false);
        return;
      }
      toast.success("Rendez-vous demandé !");
      setShowModal(false);
      setNewRdv({ medecinId: "", date: null, motif: "" });
      refreshRendezVous();
    } catch {
      toast.error("Erreur lors de la prise de rendez-vous");
    }
    setAdding(false);
  };

  // Confirmation d'un rendez-vous (NOUVELLE FONCTIONNALITÉ)
  const handleConfirm = async (id) => {
    setConfirming(id);
    try {
      const res = await fetch(`http://localhost:5000/api/rendezvous/confirmer/${id}`, {
        method: 'PUT',
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Erreur lors de la confirmation");
        setConfirming(null);
        return;
      }
      toast.success("Rendez-vous confirmé avec succès !");
      refreshRendezVous();
    } catch (error) {
      toast.error(error.message || "Erreur lors de la confirmation");
    }
    setConfirming(null);
  };

  // Annulation d'un rendez-vous (API)
  const handleCancel = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/rendezvous/annuler/${id}`, {
        method: 'PUT',
      });
      if (!res.ok) throw new Error();
      toast.info("Rendez-vous annulé.");
      // Rafraîchir la liste
      refreshRendezVous();
    } catch {
      toast.error("Erreur lors de l'annulation");
    }
  };

  // Format date/heure
  const formatDate = (date) =>
    date.toLocaleDateString("fr-FR", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }) +
    " à " +
    date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  // Retourne la liste des heures à exclure pour le jour sélectionné
  const getExcludedTimes = () => {
    if (!newRdv.date) return [];
    return indisponibles
      .filter(d =>
        d.getFullYear() === newRdv.date.getFullYear() &&
        d.getMonth() === newRdv.date.getMonth() &&
        d.getDate() === newRdv.date.getDate()
      );
  };
  const generateTimeSlots = () => {
    const start = new Date();
    start.setHours(9, 0, 0, 0);
    const end = new Date();
    end.setHours(18, 0, 0, 0);
  
    const times = [];
    while (start <= end) {
      times.push(new Date(start));
      start.setMinutes(start.getMinutes() + 15);
    }
    return times;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-8">
      {/* Toast notifications */}
      <ToastContainer position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent flex items-center gap-3">
            <Calendar size={32} className="text-indigo-600" />
            Mes rendez-vous
          </h2>
          <p className="text-slate-600 text-lg">Gérez vos consultations médicales en toute simplicité</p>
        </div>
        <button
          className="group flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
          onClick={() => setShowModal(true)}
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          Prendre un rendez-vous
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 mb-8">
        {["Tous", "En attente", "Confirmé", "Annulé"].map((statut) => (
          <button
            key={statut}
            className={`px-6 py-2.5 rounded-full font-medium transition-all duration-300 transform hover:scale-105 ${filtreStatut === statut
              ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
              : "bg-white/80 backdrop-blur-sm text-slate-700 border border-slate-200 hover:bg-white hover:shadow-md"
              }`}
            onClick={() => setFiltreStatut(statut)}
          >
            {statut}
          </button>
        ))}
      </div>

      {/* À venir */}
      <section className="mb-12">
        <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></div>
          À venir
        </h3>
        {loading ? (
          <div className="flex items-center gap-3 text-indigo-600 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-lg font-medium">Chargement de vos rendez-vous...</span>
          </div>
        ) : rdvAvenir.length === 0 ? (
          <div className="text-center py-12 bg-white/60 backdrop-blur-sm rounded-3xl border border-slate-200">
            <Calendar size={48} className="mx-auto text-slate-400 mb-4" />
            <p className="text-slate-500 text-lg">Aucun rendez-vous à venir.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rdvAvenir.map((rdv, index) => (
              <div
                key={rdv.id}
                className="group bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-xl p-6 flex flex-col gap-4 border border-white/50 transform hover:scale-105 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-3 text-indigo-700 font-bold text-lg">
                  <div className="p-2 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl">
                    <User size={20} />
                  </div>
                  Dr {rdv.medecinNom}
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="p-2 bg-slate-100 rounded-xl">
                    <Clock size={18} />
                  </div>
                  <span className="font-medium">{formatDate(rdv.date)}</span>
                </div>
                <div className="text-slate-600 bg-slate-50 rounded-xl p-3">
                  <span className="font-semibold text-slate-800">Motif :</span> {rdv.motif}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-bold ${STATUS_COLORS[rdv.statut]}`}
                  >
                    {rdv.statut}
                  </span>
                  <div className="flex items-center gap-2">
                    {rdv.statut === "En attente" && (
                      <CheckCircle size={20} className="text-amber-500" />
                    )}
                    {rdv.statut === "Confirmé" && (
                      <CheckCircle size={20} className="text-emerald-500" />
                    )}
                    {rdv.statut === "Annulé" && (
                      <XCircle size={20} className="text-rose-500" />
                    )}
                  </div>
                </div>

                {/* Boutons d'action - SECTION AMÉLIORÉE */}
                {rdv.statut !== "Annulé" && rdv.date > now && (
                  <div className="flex gap-2 mt-3">
                    {/* Bouton Confirmer - NOUVEAU */}
                    {rdv.statut === "En attente" && (
                      <button
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-medium text-sm px-4 py-2 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                        onClick={() => handleConfirm(rdv.id)}
                        disabled={confirming === rdv.id}
                      >
                        {confirming === rdv.id ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          <Check size={16} />
                        )}
                        {confirming === rdv.id ? "Confirmation..." : "Confirmer"}
                      </button>
                    )}

                    {/* Bouton Annuler */}
                    <button
                      className="flex-1 text-rose-600 hover:text-rose-700 font-medium text-sm bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl transition-all duration-200"
                      onClick={() => handleCancel(rdv.id)}
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Passés */}
      <section>
        <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-slate-400 to-slate-500 rounded-full"></div>
          Passés
        </h3>
        {loading ? (
          <div className="flex items-center gap-3 text-indigo-600 bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-lg font-medium">Chargement de vos rendez-vous...</span>
          </div>
        ) : rdvPasses.length === 0 ? (
          <div className="text-center py-12 bg-white/60 backdrop-blur-sm rounded-3xl border border-slate-200">
            <Clock size={48} className="mx-auto text-slate-400 mb-4" />
            <p className="text-slate-500 text-lg">Aucun rendez-vous passé.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rdvPasses.map((rdv, index) => (
              <div
                key={rdv.id}
                className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-md p-6 flex flex-col gap-4 border border-white/50 opacity-75 hover:opacity-90 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-3 text-slate-600 font-bold text-lg">
                  <div className="p-2 bg-slate-100 rounded-xl">
                    <User size={20} />
                  </div>
                  Dr {rdv.medecinNom}
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="p-2 bg-slate-100 rounded-xl">
                    <Clock size={18} />
                  </div>
                  <span className="font-medium">{formatDate(rdv.date)}</span>
                </div>
                <div className="text-slate-500 bg-slate-50 rounded-xl p-3">
                  <span className="font-semibold text-slate-700">Motif :</span> {rdv.motif}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-bold ${STATUS_COLORS[rdv.statut]}`}
                  >
                    {rdv.statut}
                  </span>
                  <div className="flex items-center gap-2">
                    {rdv.statut === "En attente" && (
                      <CheckCircle size={20} className="text-amber-500" />
                    )}
                    {rdv.statut === "Confirmé" && (
                      <CheckCircle size={20} className="text-emerald-500" />
                    )}
                    {rdv.statut === "Annulé" && (
                      <XCircle size={20} className="text-rose-500" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modale prise de rendez-vous - VERSION AMÉLIORÉE */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-gradient-to-br from-white via-white to-slate-50/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-lg relative border border-white/60 transform animate-in zoom-in-95 duration-300">
            {/* Bouton fermer amélioré */}
            <button
              className="absolute top-6 right-6 text-slate-400 hover:text-rose-500 p-2 hover:bg-rose-50 rounded-2xl transition-all duration-200 group"
              onClick={() => setShowModal(false)}
              aria-label="Fermer"
            >
              <X size={24} className="group-hover:rotate-90 transition-transform duration-200" />
            </button>

            {/* Titre avec gradient et icône */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl shadow-lg">
                  <Plus size={24} className="text-white" />
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Prendre un rendez-vous
                </h3>
              </div>
              <p className="text-slate-600 text-lg ml-16">Planifiez votre consultation médicale</p>
            </div>

            <form onSubmit={handleAddRdv} className="space-y-8">
              {/* Sélecteur médecin amélioré */}
              <div className="group">
                <label className="flex items-center gap-2 text-sm font-bold mb-3 text-slate-700">
                  <Stethoscope size={18} className="text-indigo-500" />
                  Médecin
                </label>
                <div className="relative">
                  <select
                    className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 bg-white/80 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 text-slate-700 font-medium shadow-sm hover:shadow-md"
                    value={newRdv.medecinId}
                    onChange={(e) =>
                      setNewRdv((r) => ({ ...r, medecinId: e.target.value }))
                    }
                    required
                  >
                    <option value="" className="text-slate-400">Choisir un médecin</option>
                    {medecins.map((m) => (
                      <option key={m.id} value={m.id} className="text-slate-700">
                        Dr {m.nom} {m.prenom} — {m.specialite}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Sélecteur date/heure amélioré */}
              <div className="group">
                <label className="flex items-center gap-2 text-sm font-bold mb-3 text-slate-700">
                  <CalendarDays size={18} className="text-indigo-500" />
                  Date et heure
                </label>
                <div className="relative">
                <DatePicker
  className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 bg-white/80 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 text-slate-700 font-medium shadow-sm hover:shadow-md"
  selected={newRdv.date}
  onChange={(date) => setNewRdv((r) => ({ ...r, date }))}
  showTimeSelect
  timeFormat="HH:mm"
  timeIntervals={15}
  dateFormat="Pp"
  minDate={new Date()}
  placeholderText="Choisir une date et heure"
  required
  includeTimes={generateTimeSlots()}
  excludeTimes={getExcludedTimes()} // continue à exclure les RDV pris
/>


                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Motif amélioré */}
              <div className="group">
                <label className="flex items-center gap-2 text-sm font-bold mb-3 text-slate-700">
                  <FileText size={18} className="text-indigo-500" />
                  Motif
                </label>
                <div className="relative">
                  <input
                    className="w-full border-2 border-slate-200 rounded-2xl px-5 py-4 bg-white/80 backdrop-blur-sm focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-300 text-slate-700 font-medium shadow-sm hover:shadow-md"
                    type="text"
                    value={newRdv.motif}
                    onChange={(e) =>
                      setNewRdv((r) => ({ ...r, motif: e.target.value }))
                    }
                    placeholder="Décrivez le motif de votre consultation"
                    required
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </div>
              </div>

              {/* Bouton Valider ultra-moderne */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-700 hover:via-purple-700 hover:to-indigo-700 text-white font-bold py-4 rounded-2xl mt-8 flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                disabled={adding}
              >
                {/* Effet de brillance */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                {adding ? (
                  <>
                    <Loader2 className="animate-spin" size={22} />
                    <span className="text-lg">Validation en cours...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle size={22} className="group-hover:scale-110 transition-transform duration-200" />
                    <span className="text-lg">Valider le rendez-vous</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
