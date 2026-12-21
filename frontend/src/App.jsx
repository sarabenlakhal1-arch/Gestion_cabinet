import React, { useState } from 'react';

// Importation unique des composants structurels
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Importation des pages
import Accueil from './pages/Accueil';
import Patients from './pages/Patients';
import RendezVous from './pages/RendezVous';
import Consultations from './pages/Consultations';
import Facturation from './pages/Facturation';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authPage, setAuthPage] = useState('login');
  const [currentPage, setCurrentPage] = useState('accueil');

  if (!isAuthenticated) {
    if (authPage === 'register') {
      return <Register onNavigate={(page) => setAuthPage(page)} onLogin={() => setIsAuthenticated(true)} />;
    }
    return <Login onNavigate={(page) => setAuthPage(page)} onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans text-slate-800 overflow-hidden">
      
      {/* LA SIDEBAR UNIQUE */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        onLogout={() => setIsAuthenticated(false)} 
      />

      {/* CONTENEUR PRINCIPAL */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header currentPage={currentPage} />

        <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50">
          {currentPage === 'accueil' && <Accueil setCurrentPage={setCurrentPage} />}
          {currentPage === 'patients' && <Patients />}
          {currentPage === 'rendez-vous' && <RendezVous />}
          {currentPage === 'consultations' && <Consultations />}
          {currentPage === 'facturation' && <Facturation />}
        </div>
      </main>
    </div>
  );
}

export default App;