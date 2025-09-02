import React, { useState, useEffect } from "react";
import Navbar from "../Components/Navbar";
import Header from "../Components/Header";
import Hero from "../Components/Hero";
import FeaturesSection from "../Components/FeaturesSection";
import AboutStatsSection from "../Components/AboutStatsSection";
import ContactSection from "../Components/ContactSection";
import FooterSection from "../Components/FooterSection";

function Home() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/services')
      .then(res => {
        if (!res.ok) throw new Error('Erreur lors de la récupération des services médicaux');
        return res.json();
      })
      .then(data => {
        setServices(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur : {error}</div>;

  return (
    <div>
      <Navbar />
      <Header />
      <FeaturesSection services={services} />
      <AboutStatsSection />
      <Hero />
      <ContactSection />
      <FooterSection />
    </div>
  );
}

export default Home;