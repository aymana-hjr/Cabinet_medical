import React from "react";
import { Users, Award, Clock, MapPin } from "lucide-react";

const AboutStatsSection = () => {
  const stats = [
    {
      icon: <Users className="w-7 h-7 text-blue-600" />,
      value: "600+",
      label: "Patients suivis",
    },
    {
      icon: <Award className="w-7 h-7 text-blue-600" />,
      value: "10+",
      label: "Années d'expérience",
    },
    {
      icon: <Clock className="w-7 h-7 text-blue-600" />,
      value: "24/7",
      label: "Service d'urgence",
    },
    {
      icon: <MapPin className="w-7 h-7 text-blue-600" />,
      value: "1",
      label: "Cabinet moderne",
    },
  ];

  return (
    <section className="bg-gray-50 py-20 md:py-28 relative overflow-hidden">
      <div className="absolute -top-10 -left-10 w-72 h-72 bg-blue-100 rounded-full opacity-30 blur-3xl" />
      <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-blue-200 rounded-full opacity-20 blur-2xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-400 mb-6">
          À Propos de Notre Cabinet
        </h2>

        <p className="text-lg md:text-xl text-center text-gray-600 leading-relaxed max-w-3xl mx-auto mb-16">
          Depuis plus de <span className="font-semibold text-blue-600">10 ans</span>, notre cabinet médical
          s'engage à fournir des soins de <span className="font-semibold text-blue-600">qualité</span> dans un environnement
          <span className="font-semibold text-blue-600"> chaleureux et professionnel</span>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center bg-white shadow-md rounded-xl p-6 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="bg-blue-100 p-3 rounded-full mb-4 shadow-inner">
                {stat.icon}
              </div>
              <div className="text-3xl font-bold text-gray-800">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-2">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutStatsSection;
