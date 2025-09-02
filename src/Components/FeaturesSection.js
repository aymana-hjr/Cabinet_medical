import React from "react";
import FeatureCard from "./FeatureCard";
import { Shield, Clock } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-stethoscope-icon lucide-stethoscope h-9 w-9">
          <path d="M11 2v2" />
          <path d="M5 2v2" />
          <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
          <path d="M8 15a6 6 0 0 0 12 0v-3" />
          <circle cx="20" cy="10" r="2" />
        </svg>
      ),
      title: "Médecine Générale",
      description:
        "Consultations générales, bilans de santé, suivi médical personnalisé et prévention.",
      list: [
        "Consultation adulte",
        "Bilan de santé",
        "Certificats médicaux"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-heart-icon lucide-heart h-9 w-9">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
      ),
      title: "Cardiologie",
      description:
        "Diagnostic et suivi des maladies cardiovasculaires avec équipements modernes.",
      list: [
        "ECG",
        "Échographie cardiaque",
        "Certificats médicaux"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-baby-icon lucide-baby h-9 w-9">
          <path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/>
          <path d="M15 12h.01"/>
          <path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>
          <path d="M9 12h.01"/>
        </svg>
      ),
      title: "Pédiatrie",
      description:
        "Soins spécialisés pour les enfants et adolescents, vaccinations et suivi de croissance.",
      list: [
        "Consultations enfants",
        "Vaccinations",
        "Suivi développement"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye-icon lucide-eye h-9 w-9">
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      ),
      title: "Ophtalmologie",
      description:
        "Examens de la vue, dépistage et traitement des troubles oculaires.",
      list: [
        "Examen de vue",
        "Dépistage glaucome",
        "Correction visuelle"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-bone-icon lucide-bone h-9 w-9">
          <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/>
        </svg>
      ),
      title: "Rhumatologie",
      description:
        "Traitement des douleurs articulaires, arthrose et maladies rhumatismales.",
      list: [
        "Consultation rhumato",
        "Infiltrations",
        "Rééducation"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },

    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-brain-icon lucide-brain h-9 w-9">
          <path d="M12 18V5"/>
          <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/>
          <path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"/>
          <path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"/>
          <path d="M18 18a4 4 0 0 0 2-7.464"/>
          <path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"/>
          <path d="M6 18a4 4 0 0 1-2-7.464"/>
          <path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"/>
        </svg>
      ),
      title: "Neurologie",
      description:
        "Diagnostic et suivi des troubles neurologiques et du système nerveux.",
      list: [
        "Consultation neuro",
        "EEG",
        "Suivi migraines"
      ],
      button: {
        label: "En savoir plus",
        onClick: () => {}, // à personnaliser si besoin
      },
    },

  ];

  return (
    <section className="py-24 bg-gradient-to-br from-blue-100 via-cyan-100 to-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-200 to-transparent"></div>
      <div className="absolute -left-24 top-1/4 w-64 h-64 bg-blue-300/20 rounded-full blur-2xl"></div>
      <div className="absolute -right-24 bottom-1/4 w-80 h-80 bg-cyan-200/20 rounded-full blur-2xl"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1 bg-white/80 border border-blue-200 rounded-full text-blue-500 text-sm font-semibold mb-4 shadow">
            Nos Services Médicaux
          </div>
          <h2 className="text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-blue-500 to-cyan-500 drop-shadow-lg">
            Une gamme complète de services médicaux pour répondre à tous vos besoins de santé
          </h2>
          <div className="mx-auto max-w-2xl">
            <p className="text-xl text-gray-600">
              avec des spécialistes qualifiés et des équipements de pointe
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
        {/* Section urgences */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center mt-12">
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-red-600 mr-3" />
            <h3 className="text-2xl font-bold text-red-800">Service d'Urgences</h3>
          </div>
          <p className="text-red-700 mb-6">
            Notre service d'urgences est disponible 24h/24 et 7j/7 pour tous vos besoins médicaux urgents.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <div className="flex items-center text-red-600">
              <Clock className="w-5 h-5 mr-2" />
              <span className="font-semibold">Disponible 24h/24</span>
            </div>
            <button className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg shadow transition">
              Urgence: 05 71 80 94 04
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
