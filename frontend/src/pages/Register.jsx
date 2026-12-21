import React, { useState } from 'react';
import { Building2, Lock, Mail, User, ArrowRight } from 'lucide-react';

function Register({ onNavigate, onLogin }) {
  const [formData, setFormData] = useState({ nomComplet: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nomComplet || !formData.email || !formData.password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    // Simulation d'inscription réussie
    onLogin();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 font-sans p-6">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B1329] via-[#112B48] to-[#1E6091] opacity-90 pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1E6091] to-[#C81D25]"></div>

        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-[#112B48] text-white items-center justify-center shadow-lg mb-4">
            <Building2 className="w-8 h-8 text-[#C81D25]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#112B48]">
            MEDIC<span className="text-[#C81D25]">ERP</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Créez votre compte administrateur</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-[#C81D25] text-xs font-semibold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Nom complet / Docteur</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                name="nomComplet"
                value={formData.nomComplet}
                onChange={handleChange}
                placeholder="Dr. Administrateur"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Adresse Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@medicerp.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Mot de passe</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 py-3.5 bg-[#112B48] hover:bg-[#0B1329] text-white font-semibold rounded-xl shadow-lg transition duration-200 text-sm mt-2"
          >
            <span>S'inscrire</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-100 pt-6">
          <p className="text-xs text-slate-500">
            Vous avez déjà un compte ?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-[#C81D25] font-bold hover:underline ml-1"
            >
              Se connecter
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;