import React, { useState, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Edit3, 
  Trash2, 
  X 
} from 'lucide-react';

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);

  // États pour les messages de retour visuel
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    cin: '',
    telephone: '',
    adresse: ''
  });

  const [errors, setErrors] = useState({});

  // RegEx de validation
  const regexNomPrenom = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  const regexCin = /^[a-zA-Z0-9]+$/;
  const regexTelephone = /^[0-9+\s-]{8,15}$/;
  const regexAdresse = /^[a-zA-Z0-9À-ÿ\s'.,-/]+$/;

  // Récupération de la liste des patients depuis le backend Spring Boot
  const fetchPatients = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/patients');
      if (!response.ok) throw new Error('Erreur réseau');
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error('Erreur de chargement des patients :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom est obligatoire.";
    else if (!regexNomPrenom.test(formData.nom)) newErrors.nom = "Lettres uniquement.";

    if (!formData.prenom.trim()) newErrors.prenom = "Le prénom est obligatoire.";
    else if (!regexNomPrenom.test(formData.prenom)) newErrors.prenom = "Lettres uniquement.";

    if (!formData.cin.trim()) newErrors.cin = "La CIN est obligatoire.";
    else if (!regexCin.test(formData.cin)) newErrors.cin = "Pas de caractères spéciaux.";

    if (formData.telephone.trim() && !regexTelephone.test(formData.telephone)) {
      newErrors.telephone = "Chiffres uniquement.";
    }
    if (formData.adresse.trim() && !regexAdresse.test(formData.adresse)) {
      newErrors.adresse = "Caractères non autorisés.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Empêche le rechargement brutal de la page
    if (!validateForm()) return;

    setSuccessMessage('');
    setErrorMessage('');

    const isEditing = editingId !== null;
    const url = isEditing
      ? `http://localhost:8081/api/patients/${editingId}`
      : 'http://localhost:8081/api/patients';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSuccessMessage(isEditing ? "Patient mis à jour avec succès !" : "Patient enregistré avec succès !");
        resetForm();
        fetchPatients();
        
        // Disparition automatique du message après 4 secondes
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        const errText = await response.text();
        setErrorMessage("Erreur serveur : " + errText);
      }
    } catch (error) {
      console.error("Erreur de soumission :", error);
      setErrorMessage("Impossible de contacter le serveur Spring Boot. Vérifiez qu'il est bien démarré.");
    }
  };

  const handleEdit = (patient) => {
    setEditingId(patient.id);
    setFormData({
      nom: patient.nom || '',
      prenom: patient.prenom || '',
      cin: patient.cin || '',
      telephone: patient.telephone || '',
      adresse: patient.adresse || ''
    });
    setErrors({});
    setSuccessMessage('');
    setErrorMessage('');
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ nom: '', prenom: '', cin: '', telephone: '', adresse: '' });
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce patient ?")) {
      try {
        const response = await fetch(`http://localhost:8081/api/patients/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setSuccessMessage("Patient supprimé avec succès.");
          fetchPatients();
          setTimeout(() => setSuccessMessage(''), 4000);
        } else {
          setErrorMessage("Erreur lors de la suppression du patient.");
        }
      } catch (error) {
        console.error("Erreur de suppression :", error);
        setErrorMessage("Erreur réseau lors de la suppression.");
      }
    }
  };

  const filteredPatients = patients.filter((patient) => {
    const term = searchTerm.toLowerCase();
    return (
      patient.nom.toLowerCase().includes(term) ||
      patient.prenom.toLowerCase().includes(term) ||
      patient.cin.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8">
      {/* Formulaire stylisé */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1E6091] to-[#C81D25]"></div>
        
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              {editingId ? "Modifier les informations du patient" : "Enregistrer un nouveau patient"}
            </h3>
            <p className="text-xs text-slate-500">Remplissez les champs obligatoires marqués d'un astérisque (*).</p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center space-x-2 text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
            >
              <X className="w-4 h-4" />
              <span>Annuler</span>
            </button>
          )}
        </div>

        {/* Messages de feedback utilisateur */}
        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold rounded-xl flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-sm font-semibold rounded-xl flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Nom *</label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.nom ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
              placeholder="Ex: Alami"
            />
            {errors.nom && <p className="text-red-500 text-xs mt-1 font-medium">{errors.nom}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Prénom *</label>
            <input
              type="text"
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.prenom ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
              placeholder="Ex: Mohammed"
            />
            {errors.prenom && <p className="text-red-500 text-xs mt-1 font-medium">{errors.prenom}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">CIN *</label>
            <input
              type="text"
              name="cin"
              value={formData.cin}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.cin ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
              placeholder="Ex: AB12345"
            />
            {errors.cin && <p className="text-red-500 text-xs mt-1 font-medium">{errors.cin}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Téléphone</label>
            <input
              type="text"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.telephone ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
              placeholder="Ex: 0600000000"
            />
            {errors.telephone && <p className="text-red-500 text-xs mt-1 font-medium">{errors.telephone}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Adresse</label>
            <input
              type="text"
              name="adresse"
              value={formData.adresse}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.adresse ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
              placeholder="Ex: Boulevard Mohammed V, Casablanca"
            />
            {errors.adresse && <p className="text-red-500 text-xs mt-1 font-medium">{errors.adresse}</p>}
          </div>

          <div className="md:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              className={`flex items-center space-x-2 px-6 py-3 text-white font-semibold rounded-xl shadow-lg transition duration-200 ${
                editingId ? 'bg-[#5C1D24] hover:bg-opacity-90 shadow-red-900/20' : 'bg-[#C81D25] hover:bg-red-700 shadow-red-600/30'
              }`}
            >
              <UserPlus className="w-5 h-5" />
              <span>{editingId ? "Enregistrer les modifications" : "Ajouter le patient"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Tableau et Recherche */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              Liste des Patients enregistrés
            </h3>
            <p className="text-xs text-slate-500">Total : {filteredPatients.length} patient(s)</p>
          </div>
          <div className="w-full md:w-80 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par nom, CIN..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Chargement des données...</div>
        ) : filteredPatients.length === 0 ? (
          <div className="text-center py-12 text-slate-400">Aucun patient trouvé.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#112B48] text-white text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Nom & Prénom</th>
                  <th className="px-6 py-4">CIN</th>
                  <th className="px-6 py-4">Téléphone</th>
                  <th className="px-6 py-4">Adresse</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-semibold text-slate-500">#{patient.id}</td>
                    <td className="px-6 py-4 font-bold text-[#112B48]">
                      {patient.nom} {patient.prenom}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 font-mono text-xs rounded-md text-slate-700 border border-slate-200">
                        {patient.cin}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{patient.telephone || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{patient.adresse || '—'}</td>
                    <td className="px-6 py-4 text-center space-x-2">
                      <button
                        onClick={() => handleEdit(patient)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#1E6091] hover:bg-[#112B48] text-white font-medium rounded-lg text-xs shadow transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modifier</span>
                      </button>
                      <button
                        onClick={() => handleDelete(patient.id)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-[#C81D25] font-semibold rounded-lg text-xs transition border border-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Patients;