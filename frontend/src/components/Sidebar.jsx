import React from 'react';
import { 
  Home, 
  Users, 
  Calendar, 
  FileText, 
  CreditCard, 
  Building2, 
  LogOut,
  ShieldAlert
} from 'lucide-react';

function Sidebar({ currentPage, setCurrentPage, onLogout }) {
  // Organisation par sections thématiques pour réduire la charge cognitive
  const navigationGroups = [
    {
      title: 'Principal',
      items: [
        { id: 'accueil', label: 'Tableau de bord', icon: Home }
      ]
    },
    {
      title: 'Clinique',
      items: [
        { id: 'patients', label: 'Patients', icon: Users },
        { id: 'rendez-vous', label: 'Rendez-vous', icon: Calendar },
        { id: 'consultations', label: 'Consultations', icon: FileText }
      ]
    },
    {
      title: 'Administration',
      items: [
        { id: 'facturation', label: 'Facturation', icon: CreditCard }
      ]
    }
  ];

  return (
    <aside className="w-72 bg-[#0B1329] text-white flex flex-col shadow-xl shrink-0 select-none border-r border-[#112B48]/50">
      
      {/* Brand Header / Logo */}
      <div className="p-6 border-b border-[#112B48] flex items-center space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C81D25] to-[#5C1D24] flex items-center justify-center font-bold text-lg text-white shadow-md shadow-red-950/30">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-white uppercase">
            MEDIC<span className="text-[#C81D25]">ERP</span>
          </h1>
          <p className="text-[11px] text-slate-400 font-medium">Cabinet Médical Pro</p>
        </div>
      </div>

      {/* Navigation Groupée */}
      <nav className="flex-1 px-4 py-6 space-y-6 overflow-y-auto">
        {navigationGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1.5">
            {/* Titre de section minimaliste */}
            <h3 className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {group.title}
            </h3>
            
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`w-full group relative flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ease-in-out ${
                      isActive
                        ? 'bg-[#C81D25] text-white shadow-lg shadow-red-900/20'
                        : 'text-slate-300 hover:bg-[#112B48]/70 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 transition-transform duration-150 ${isActive ? 'scale-110' : 'group-hover:scale-110 text-slate-400 group-hover:text-white'}`} />
                    <span className="tracking-wide">{item.label}</span>
                    
                    {/* Indicateur subtil pour l'élément actif */}
                    {isActive && (
                      <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / Utilisateur & Déconnexion */}
      <div className="p-4 m-4 rounded-2xl bg-[#112B48]/50 border border-[#112B48] backdrop-blur-sm space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-[#1E6091] text-white flex items-center justify-center font-bold text-xs shadow">
            DR
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">Dr. Administrateur</p>
            <p className="text-[10px] text-emerald-400 font-medium flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
              <span>En ligne</span>
            </p>
          </div>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-200 text-xs font-semibold rounded-xl transition border border-red-900/40"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        )}
      </div>

    </aside>
  );
}

export default Sidebar;