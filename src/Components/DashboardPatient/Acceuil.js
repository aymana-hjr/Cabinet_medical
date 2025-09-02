import React from 'react';
import { Calendar, Folder, Mail, FileText, User } from 'lucide-react';

export default function Acceuil() {
  return (
    <div className="p-6 text-gray-800 dark:text-white space-y-6">
      <h1 className="text-3xl font-bold">Bienvenue dans votre espace patient</h1>

      <p className="text-lg text-gray-600 dark:text-gray-300">
        Gérez facilement vos rendez-vous, vos documents médicaux, et échangez avec votre médecin via la messagerie sécurisée.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
        <Card
          icon={<Calendar className="text-blue-600 w-6 h-6" />}
          title="Mes rendez-vous"
          description="Voir, modifier ou annuler vos prochains rendez-vous."
        />
        <Card
          icon={<Folder className="text-green-600 w-6 h-6" />}
          title="Dossier médical"
          description="Consultez vos antécédents médicaux et ordonnances."
        />
        <Card
          icon={<Mail className="text-purple-600 w-6 h-6" />}
          title="Boîte de réception"
          description="Communiquez rapidement avec votre médecin."
        />
        <Card
          icon={<FileText className="text-yellow-600 w-6 h-6" />}
          title="Documents"
          description="Téléchargez ou consultez vos analyses, radios, etc."
        />
        <Card
          icon={<User className="text-red-600 w-6 h-6" />}
          title="Profil"
          description="Gérez vos informations personnelles."
        />
      </div>
    </div>
  );
}

function Card({ icon, title, description }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 transition hover:scale-[1.02] hover:shadow-lg">
      <div className="flex items-center gap-4 mb-3">
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-xl">
          {icon}
        </div>
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}
