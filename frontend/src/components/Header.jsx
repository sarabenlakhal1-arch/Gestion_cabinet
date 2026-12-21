import React from 'react';

function Header({ currentPage }) {
  const pageTitles = {
    accueil: {
      title: 'Tableau de bord',
      subtitle: 'Aperçu global des activités et statistiques du cabinet.'
    },
    patients: {
      title: 'Dossiers Patients',
      subtitle: "Gérez l'ensemble des patients et leurs informations médicales."
    },
    'rendez-vous': {
      title: 'Agenda des Rendez-vous',
      subtitle: "Planifiez et suivez l'agenda des consultations du cabinet."
    },
    consultations: {
      title: 'Dossier des Consultations',
      subtitle: 'Suivi médical, diagnostics et prescriptions cliniques.'
    },
    facturation: {
      title: 'Facturation et Paiements',
      subtitle: 'Gestion des reçus, honoraires et règlements.'
    }
  };

  const currentInfo = pageTitles[currentPage] || {
    title: 'Espace Cabinet',
    subtitle: 'Bienvenue sur votre ERP Médical.'
  };

  return (
    <header className="bg-white border-b border-slate-200 h-20 flex items-center justify-between px-8 shadow-sm shrink-0">
      
      {/* Titre et Contexte de la page active */}
      <div>
        <h2 className="text-lg font-bold text-[#112B48] tracking-tight">
          {currentInfo.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{currentInfo.subtitle}</p>
      </div>

      {/* Zone Droite : Indicateur de statut & Profil Utilisateur */}
      <div className="flex items-center space-x-6">
        
        {/* Badge d'état système discret */}
        <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Système Opérationnel</span>
        </div>

        <div className="hidden md:block h-6 w-px bg-slate-200"></div>

        {/* Bloc Profil Praticien */}
        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <span className="block text-sm font-bold text-[#112B48]">Dr. Administrateur</span>
            <span className="block text-xs text-slate-400 font-medium">Médecin Principal</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#112B48] to-[#1E6091] text-white flex items-center justify-center font-bold text-sm shadow-md border border-slate-100">
            DR
          </div>
        </div>

      </div>
    </header>
  );
}

export default Header;