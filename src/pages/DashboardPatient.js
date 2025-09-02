import React from 'react';
import PatientHeader from '../Components/DashboardPatient/PatientHeader';
import PatientSidebar from '../Components/DashboardPatient/PatientSidebar';
import { Routes, Route } from 'react-router-dom';
import MesRendezVous from '../Components/DashboardPatient/MesRendezVous';
import DossierMedical from '../Components/DashboardPatient/DossierMedical';
import BoiteReception from '../Components/DashboardPatient/BoiteReception';
import MessagesEnvoyes from '../Components/DashboardPatient/MessagesEnvoyes';
import Documents from '../Components/DashboardPatient/Documents';
import ProfilPatient from '../Components/DashboardPatient/ProfilPatient';
import Acceuil from '../Components/DashboardPatient/Acceuil';

export default function DashboardPatient() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
      <PatientHeader />
      <div className="flex h-[calc(100vh-64px)] bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
        <PatientSidebar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Acceuil />} />
            <Route path="rendezvous" element={<MesRendezVous />} />
            <Route path="dossier-medical" element={<DossierMedical />} />
            <Route path="inbox" element={<BoiteReception />} />
            <Route path="sent" element={<MessagesEnvoyes />} />
            <Route path="documents" element={<Documents />} />
            <Route path="profil" element={<ProfilPatient />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
