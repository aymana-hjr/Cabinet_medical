import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, Calendar } from "lucide-react";

function ContactSection() {


  



  const [formData, setFormData] = useState({
    nom: '',
    telephone: '',
    email: '',
    sujet: '',
    message: ''
  });
  const [focusedField, setFocusedField] = useState(null);
  const [info, setInfo] = useState(''); 

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setInfo(""); // reset message
    fetch('http://localhost:5000/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
      .then((res) => res.json())
      .then((data) => {
        setInfo(data.message);
        // Ici on vide le formulaire :
        setFormData({ nom: '', telephone: '', email: '', sujet: '', message: '' });
      })
      .catch((err) => {
        console.error(err);
        setInfo("Erreur lors de l'envoi.");
      });
  };



  return (
    <section className="relative py-32 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-hidden">
      {/* Arrière-plan animé */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-10 blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-gradient-to-l from-indigo-400 to-cyan-500 rounded-full opacity-15 blur-3xl animate-pulse" style={{animationDelay: '1s'}} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-pink-300 to-blue-400 rounded-full opacity-5 blur-2xl animate-pulse" style={{animationDelay: '2s'}} />
      </div>

      {/* Grille de points décorative */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(59,130,246,0.15)_1px,transparent_0)] bg-[length:40px_40px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* En-tête avec animation */}
        <div className="text-center mb-20">
          <div className="inline-block p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-6 shadow-xl">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-purple-600 to-indigo-700 mb-6 tracking-tight">
            Contactez-nous
          </h2>
          <div className="w-32 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto rounded-full mb-8" />
          <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Transformez votre vision en réalité. Notre équipe d'experts est là pour vous accompagner à chaque étape de votre parcours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Formulaire amélioré */}
          <div className="order-2 lg:order-1">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 space-y-8 border border-white/20 hover:shadow-3xl transition-all duration-500">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-gray-800 mb-2">Envoyez-nous un message</h3>
                <p className="text-gray-600">Nous vous répondrons dans les plus brefs délais</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 transition-colors duration-200">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('nom')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-4 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-300 placeholder-gray-400 text-gray-800"
                      placeholder="Votre nom complet"
                      required
                    />
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ${focusedField === 'nom' ? 'w-full' : 'w-0'}`} />
                  </div>

                  <div className="relative group">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      name="telephone"
                      value={formData.telephone}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('telephone')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-4 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-300 placeholder-gray-400 text-gray-800"
                      placeholder="Votre numéro"
                    />
                    <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ${focusedField === 'telephone' ? 'w-full' : 'w-0'}`} />
                  </div>
                </div>

                <div className="relative group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-4 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-300 placeholder-gray-400 text-gray-800"
                    placeholder="votre.email@exemple.com"
                    required
                  />
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ${focusedField === 'email' ? 'w-full' : 'w-0'}`} />
                </div>

                <div className="relative group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Sujet *
                  </label>
                  <select
                    name="sujet"
                    value={formData.sujet}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField('sujet')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-4 focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-300 text-gray-800 appearance-none cursor-pointer"
                    required
                  >
                    <option value="">Sélectionnez un sujet</option>
                    <option value="rdv">🗓️ Prendre rendez-vous</option>
                    <option value="info">💬 Demande d'information</option>
                    <option value="urgence">🚨 Urgence médicale</option>
                    <option value="autre">📝 Autre demande</option>
                  </select>
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ${focusedField === 'sujet' ? 'w-full' : 'w-0'}`} />
                </div>

                <div className="relative group">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField('message')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full h-36 bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-4 resize-none focus:border-blue-500 focus:bg-white focus:outline-none transition-all duration-300 placeholder-gray-400 text-gray-800"
                    placeholder="Décrivez votre demande en détail..."
                    required
                  />
                  <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ${focusedField === 'message' ? 'w-full' : 'w-0'}`} />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-5 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl flex items-center justify-center gap-3 group"
                >
                  <Send className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                  Envoyer le message
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                </button>
              </form>
            </div>
          </div>

          {/* Informations de contact redesignées */}
          <div className="order-1 lg:order-2 space-y-8">
            {/* Carte principale */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
              
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Phone className="w-6 h-6" />
                  </div>
                  Nos Coordonnées
                </h3>

                <div className="space-y-6">
                  {[
                    {
                      icon: <MapPin className="w-6 h-6" />,
                      title: "Adresse",
                      details: "8 Rue ELQods , Sidi Bernoussi\n Casablanca, Maroc",
                      gradient: "from-pink-500 to-red-500"
                    },
                    {
                      icon: <Phone className="w-6 h-6" />,
                      title: "Téléphone",
                      details: "05 03 78 96 11\nUrgences: 05 71 80 94 04",
                      gradient: "from-green-500 to-blue-500"
                    },
                    {
                      icon: <Mail className="w-6 h-6" />,
                      title: "Email",
                      details: "contact@cabinet-medical.ma\nurgences@cabinet-medical.ma",
                      gradient: "from-purple-500 to-pink-500"
                    }
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm hover:bg-white/20 transition-all duration-300 group">
                      <div className={`p-3 bg-gradient-to-r ${item.gradient} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white/90 mb-1">{item.title}</div>
                        <div className="text-sm text-white/70 whitespace-pre-line leading-relaxed">{item.details}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Horaires avec design moderne */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-2xl font-bold text-gray-800">Horaires d'ouverture</h4>
              </div>
              
              <div className="space-y-3">
                {[
                  { day: "Lundi", time: "9h00 - 18h00", isOpen: true },
                  { day: "Mardi", time: "9h00 - 18h00", isOpen: true },
                  { day: "Mercredi", time: "9h00 - 18h00", isOpen: true },
                  { day: "Jeudi", time: "9h00 - 18h00", isOpen: true },
                  { day: "Vendredi", time: "9h00 - 18h00", isOpen: true },
                  { day: "Samedi", time: "Fermé", isOpen: false},
                  { day: "Dimanche", time: "Fermé", isOpen: false }
                ].map(({ day, time, isOpen }) => (
                  <div key={day} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300 group">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${isOpen ? 'bg-green-500' : 'bg-red-500'} group-hover:scale-125 transition-transform duration-300`} />
                      <span className="font-semibold text-gray-800">{day}</span>
                    </div>
                    <span className={`font-medium ${isOpen ? 'text-green-600' : 'text-red-500'}`}>
                      {time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bouton de rendez-vous */}
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white/20 rounded-2xl group-hover:bg-white/30 transition-colors duration-300">
                  <Calendar className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Rendez-vous en ligne</h4>
                  <p className="text-white/80">Planifiez votre consultation rapidement et facilement</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ContactSection;