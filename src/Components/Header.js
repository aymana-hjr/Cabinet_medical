import { Calendar, Stethoscope, Heart } from 'lucide-react';

const Header = () => {
  return (
    <section
      className="relative py-16 mt-[80px] overflow-hidden shadow-2xl"
      style={{
        backgroundImage: `
          linear-gradient(
            120deg,
            rgba(63, 81, 181, 0.60) 0%,
            rgba(0, 188, 212, 0.35) 100%
          ),
          url('/cabinet.webp')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.25), 0 1.5px 8px 0 rgba(0,0,0,0.10)',
        
        width: '100%',
        minHeight: '520px',
        border: '1.5px solid rgba(63, 81, 181, 0.10)',
        position: 'relative',
        overflow: 'hidden',
        zIndex: 1,
      }}
    >
      {/* Background animé */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-80px] left-[-80px] w-[400px] h-[400px] bg-blue-300 rounded-full blur-3xl opacity-40 animate-float-slow"></div>
        <div className="absolute bottom-[-100px] right-[-100px] w-[350px] h-[350px] bg-cyan-300 rounded-full blur-2xl opacity-30 animate-float"></div>
        <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-blue-200 rounded-full blur-2xl opacity-20 animate-pulse -translate-x-1/2 -translate-y-1/2"></div>
        <style>
          {`
            @keyframes float {
              0%, 100% { transform: translateY(0) scale(1);}
              50% { transform: translateY(-30px) scale(1.05);}
            }
            @keyframes float-slow {
              0%, 100% { transform: translateY(0) scale(1);}
              50% { transform: translateY(40px) scale(1.1);}
            }
            .animate-float { animation: float 6s ease-in-out infinite; }
            .animate-float-slow { animation: float-slow 10s ease-in-out infinite; }
          `}
        </style>
      </div>

      <div className="container mx-auto px-6 md:px-12 lg:px-20 relative z-10 flex flex-col-reverse md:flex-row items-center gap-16">
        {/* Texte principal */}
        <div className="md:w-1/2">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-blue-500 to-cyan-500 mb-6 leading-tight drop-shadow-lg">
            Votre santé, notre priorité
          </h1>
          <p className="text-gray-700 text-lg mb-10 drop-shadow">
            Bénéficiez de soins médicaux de qualité avec notre équipe de professionnels
            expérimentés. Consultations, urgences et suivi personnalisé dans un environnement
            moderne et accueillant.
          </p>

          {/* Boutons */}
          <div className="flex gap-4 mb-12">
            <button className="px-7 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-xl shadow-lg hover:scale-105 hover:shadow-xl transition duration-300 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Prendre rendez-vous
            </button>
            <button className="px-7 py-3 border-2 border-blue-500 text-blue-600 font-semibold rounded-xl bg-white hover:bg-blue-50 hover:scale-105 transition duration-300 flex items-center gap-2">
              <Stethoscope className="w-5 h-5" />
              Nos services
            </button>
          </div>

          {/* Points clés */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <Heart className="text-pink-500 w-7 h-7 drop-shadow" />
              <span className="text-white font-semibold">Soins personnalisés</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="text-blue-500 w-7 h-7 drop-shadow" />
              <span className="text-white font-semibold">Rendez-vous rapides</span>
            </div>
            <div className="flex items-center gap-3">
              <Stethoscope className="text-cyan-500 w-7 h-7 drop-shadow" />
              <span className="text-white font-semibold">Équipe experte</span>
            </div>
          </div>
        </div>

        {/* Illustration moderne */}
        <div className="md:w-1/2 flex justify-center">
          <div className="relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border-2 border-blue-200 group">
            <img
              src="/cabinet2.webp"
              alt="Cabinet Moderne"
              className="object-cover w-full h-[500px] group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-200/30 via-transparent to-transparent pointer-events-none"></div>
            <div className="absolute bottom-0 bg-white bg-opacity-80 p-6 w-full backdrop-blur-md">
              <h3 className="text-xl font-bold text-blue-900">Cabinet Moderne</h3>
              <p className="text-base text-gray-600">
                Équipements de pointe et environnement confortable pour votre bien-être
              </p>
            </div>
            {/* Glow animé */}
            <div className="absolute -inset-2 rounded-3xl border-4 border-cyan-300 opacity-30 blur-2xl animate-pulse pointer-events-none"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
