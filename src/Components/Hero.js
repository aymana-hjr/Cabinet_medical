import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Hero.css';

const Hero = () => {
  const gridRef = useRef(null);
  const rowRefs = useRef([]);
  const mouseXRef = useRef(window.innerWidth / 2);

  const items = [
    { url: "/images/hero/consultation.jpg", title: "Consultation" },
    { url: "/images/hero/salle_attente.jpg", title: "Salle d'attente" },
    { url: "/images/hero/infirmiere.jpg", title: "Soins infirmiers" },
    { url: "/images/hero/equipe.jpg", title: "Équipe médicale" },
    { url: "/images/hero/service.jpg", title: "Services" },
    { url: "/images/hero/urgence.jpg", title: "Urgences" },
    { url: "/images/hero/medecin1.jpg", title: "Médecin expert" },
    { url: "/images/hero/examen.jpg", title: "Examens" },
    { url: "/images/hero/pharmacie.jpg", title: "Pharmacie" },
    { url: "/images/hero/analyse.jpg", title: "Analyses" },
    { url: "/images/hero/hopital.jpg", title: "Infrastructure" },
    { url: "/images/hero/soin1.jpg", title: "Soins 1" },
    { url: "/images/hero/soin2.jpg", title: "Soins 2" },
    { url: "/images/hero/soin3.jpg", title: "Soins 3" },
  ];

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);

    const handleMouseMove = (e) => {
      mouseXRef.current = e.clientX;
    };

    const updateMotion = () => {
      const maxMoveAmount = 300;
      const baseDuration = 0.8;
      const inertiaFactors = [0.6, 0.4, 0.3, 0.2];

      rowRefs.current.forEach((row, index) => {
        if (row) {
          const direction = index % 2 === 0 ? 1 : -1;
          const moveAmount = ((mouseXRef.current / window.innerWidth) * maxMoveAmount - maxMoveAmount / 2) * direction;

          gsap.to(row, {
            x: moveAmount,
            duration: baseDuration + inertiaFactors[index % inertiaFactors.length],
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      });
    };

    const removeAnimationLoop = gsap.ticker.add(updateMotion);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      removeAnimationLoop();
    };
  }, []);

  return (
    <div className="noscroll loading" ref={gridRef}>
      <section
        className="intro"
        style={{
          background: 'linear-gradient(120deg, #eff6ff 0%, #dbeafe 100%)',
          marginTop: '10px',
        }}
      >
        <div className="gridMotion-container">
          {[...Array(2)].map((_, rowIndex) => (
            <div
              key={rowIndex}
              className="row"
              ref={(el) => (rowRefs.current[rowIndex] = el)}
            >
              {[...Array(7)].map((_, itemIndex) => {
                const { url, title } = items[rowIndex * 7 + itemIndex] || {};
                return (
                  <div key={itemIndex} className="row__item">
                    <div className="row__item-inner">
                      <div
                        className="row__item-img"
                        style={{ backgroundImage: `url(${url})` }}
                      ></div>
                      <div className="row__item-content">{title}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="fullview"></div>
      </section>
    </div>
  );
};

export default Hero;
