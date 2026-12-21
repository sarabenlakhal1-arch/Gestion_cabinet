import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar as CalendarIcon, 
  FileText, 
  CreditCard, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  Activity
} from 'lucide-react';

function Accueil({ setCurrentPage }) {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalRdv: 0,
    rdvAujourdhui: 0
  });

  // Charger quelques statistiques depuis le backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [resPatients, resRdv] = await Promise.all([
          fetch('http://localhost:8081/api/patients'),
          fetch('http://localhost:8081/api/rendez-vous')
        ]);
        
        const patientsData = resPatients.ok ? await resPatients.json() : [];
        const rdvData = resRdv.ok ? await resRdv.json() : [];

        setStats({
          totalPatients: patientsData.length,
          totalRdv: rdvData.length,
          rdvAujourdhui: rdvData.filter(r => r.statut === 'CONFIRME' || r.statut === 'PLANIFIE').length
        });
      } catch (error) {
        console.error("Erreur de chargement des statistiques :", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      
      {/* Bannière de bienvenue */}
      <div className="bg-gradient-to-r from-[#0B1329] to-[#112B48] rounded-2xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-[#1E6091] rounded-full opacity-25 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wider uppercase mb-4 text-slate-200 border border-white/10">
            <ShieldCheck className="w-4 h-4 text-[#C81D25]" />
            <span>Système Sécurisé & Certifié</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
            Bienvenue sur votre espace médical, Dr. Administrateur
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Votre cabinet est pleinement opérationnel. Gérez vos patients, planifiez les consultations et suivez votre agenda en toute simplicité.
          </p>
        </div>
        <div className="mt-6 md:mt-0 relative z-10 flex space-x-3">
          <button
            onClick={() => setCurrentPage('rendez-vous')}
            className="flex items-center space-x-2 px-5 py-3 bg-[#C81D25] hover:bg-red-700 text-white font-semibold rounded-xl shadow-lg transition text-sm"
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Planifier un RDV</span>
          </button>
        </div>
      </div>

      {/* Cartes de statistiques clés */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Carte 1 : Patients */}
        <div 
          onClick={() => setCurrentPage('patients')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-[#1E6091] transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1E6091] flex items-center justify-center font-bold group-hover:bg-[#1E6091] group-hover:text-white transition">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 flex items-center space-x-1">
              <TrendingUp className="w-3 h-3" />
              <span>Actif</span>
            </span>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Patients</h3>
          <p className="text-3xl font-bold text-[#112B48]">{stats.totalPatients}</p>
          <div className="mt-4 flex items-center text-xs font-semibold text-[#1E6091] group-hover:translate-x-1 transition duration-200">
            <span>Gérer les dossiers patients</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Carte 2 : Rendez-vous */}
        <div 
          onClick={() => setCurrentPage('rendez-vous')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-[#1E6091] transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold group-hover:bg-amber-600 group-hover:text-white transition">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
              Agenda
            </span>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Rendez-vous Total</h3>
          <p className="text-3xl font-bold text-[#112B48]">{stats.totalRdv}</p>
          <div className="mt-4 flex items-center text-xs font-semibold text-[#1E6091] group-hover:translate-x-1 transition duration-200">
            <span>Consulter l'agenda</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Carte 3 : Consultations */}
        <div 
          onClick={() => setCurrentPage('consultations')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-[#1E6091] transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#C81D25] flex items-center justify-center font-bold group-hover:bg-[#C81D25] group-hover:text-white transition">
              <FileText className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
              Clinique
            </span>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Consultations</h3>
          <p className="text-3xl font-bold text-[#112B48]">Suivi</p>
          <div className="mt-4 flex items-center text-xs font-semibold text-[#1E6091] group-hover:translate-x-1 transition duration-200">
            <span>Accéder aux dossiers médicaux</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

      </div>

      {/* Section des accès rapides */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-bold text-[#112B48] mb-4">Accès Rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => setCurrentPage('patients')}
            className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#112B48] text-white flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#112B48]">Patients</p>
              <p className="text-xs text-slate-500">Ajouter / Rechercher</p>
            </div>
          </button>

          <button 
            onClick={() => setCurrentPage('rendez-vous')}
            className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#1E6091] text-white flex items-center justify-center font-bold">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#112B48]">Rendez-vous</p>
              <p className="text-xs text-slate-500">Planifier l'agenda</p>
            </div>
          </button>

          <button 
            onClick={() => setCurrentPage('consultations')}
            className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#C81D25] text-white flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#112B48]">Consultations</p>
              <p className="text-xs text-slate-500">Diagnostics & soins</p>
            </div>
          </button>

          <button 
            onClick={() => setCurrentPage('facturation')}
            className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#5C1D24] text-white flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#112B48]">Facturation</p>
              <p className="text-xs text-slate-500">Paiements & reçus</p>
            </div>
          </button>
        </div>
      </div>

    </div>
  );
}

export default Accueil;