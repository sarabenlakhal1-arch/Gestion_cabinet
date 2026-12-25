import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Edit3, 
  Trash2, 
  X,
  Stethoscope
} from 'lucide-react';
import { API_URL } from '../api.js';

function Consultations() {
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    patientId: '',
    dateConsultation: '',
    motif: '',
    diagnostic: '',
    prescription: ''
  });

  const [errors, setErrors] = useState({});

  const fetchData = async () => {
    try {
      const [resConsultations, resPatients] = await Promise.all([
        fetch(`${API_URL}/api/consultations`),
        fetch(`${API_URL}/api/patients`)
      ]);
      
      if (resConsultations.ok) {
        const dataConsultations = await resConsultations.json();
        setConsultations(dataConsultations);
      }
      if (resPatients.ok) {
        const dataPatients = await resPatients.json();
        setPatients(dataPatients);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données :', error);
      setErrorMessage("Impossible de contacter le serveur Spring Boot.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patientId) newErrors.patientId = "Veuillez sélectionner un patient.";
    if (!formData.dateConsultation) newErrors.dateConsultation = "La date est obligatoire.";
    if (!formData.motif.trim()) newErrors.motif = "Le motif est obligatoire.";
    if (!formData.diagnostic.trim()) newErrors.diagnostic = "Le diagnostic est obligatoire.";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSuccessMessage('');
    setErrorMessage('');

    const isEditing = editingId !== null;
    const url = isEditing
      ? `${API_URL}/api/consultations/${editingId}`
      : `${API_URL}/api/consultations`;
    const method = isEditing ? 'PUT' : 'POST';

    const payload = {
      dateConsultation: formData.dateConsultation,
      motif: formData.motif.trim(),
      diagnostic: formData.diagnostic.trim(),
      prescription: formData.prescription.trim(),
      patient: { id: parseInt(formData.patientId, 10) }
    };

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setSuccessMessage(
          isEditing
            ? "Consultation mise à jour avec succès !"
            : "Consultation enregistrée avec succès !"
        );
        resetForm();
        fetchData();
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        const errText = await response.text();
        setErrorMessage("Erreur serveur : " + errText);
      }
    } catch (error) {
      console.error("Erreur réseau :", error);
      setErrorMessage("Impossible de contacter le serveur Spring Boot.");
    }
  };

  const handleEdit = (consultation) => {
    setEditingId(consultation.id);
    setFormData({
      patientId: consultation.patient ? consultation.patient.id : '',
      dateConsultation: consultation.dateConsultation ? consultation.dateConsultation.slice(0, 16) : '',
      motif: consultation.motif || '',
      diagnostic: consultation.diagnostic || '',
      prescription: consultation.prescription || ''
    });
    setErrors({});
    setSuccessMessage('');
    setErrorMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      patientId: '',
      dateConsultation: '',
      motif: '',
      diagnostic: '',
      prescription: ''
    });
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette consultation ?")) return;

    try {
      const response = await fetch(`${API_URL}/api/consultations/${id}`, {
        method: 'DELETE',
      });
      if (response.ok || response.status === 204) {
        setSuccessMessage("Consultation supprimée avec succès.");
        fetchData();
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        setErrorMessage("Erreur lors de la suppression.");
      }
    } catch (error) {
      console.error("Erreur de suppression :", error);
      setErrorMessage("Erreur réseau lors de la suppression.");
    }
  };

  const filteredConsultations = consultations.filter((item) => {
    const term = searchTerm.toLowerCase();
    const patientName = item.patient ? `${item.patient.nom} ${item.patient.prenom}`.toLowerCase() : '';
    const motif = item.motif ? item.motif.toLowerCase() : '';
    const diagnostic = item.diagnostic ? item.diagnostic.toLowerCase() : '';
    const prescription = item.prescription ? item.prescription.toLowerCase() : '';
    return (
      patientName.includes(term) ||
      motif.includes(term) ||
      diagnostic.includes(term) ||
      prescription.includes(term)
    );
  });

  return (
    <div className="space-y-6 sm:space-y-8 w-full">
      {/* Formulaire de consultation */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1E6091] to-[#C81D25]"></div>
        
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              {editingId ? "Modifier la consultation" : "Nouvelle consultation médicale"}
            </h3>
            <p className="text-xs text-slate-500">
              Renseignez le motif, le diagnostic et les prescriptions du patient.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center justify-center gap-2 text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition self-start sm:self-auto"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>Annuler</span>
            </button>
          )}
        </div>

        {/* Messages de feedback utilisateur */}
        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold rounded-xl flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-sm font-semibold rounded-xl flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Patient *
            </label>
            <select
              name="patientId"
              value={formData.patientId}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.patientId
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            >
              <option value="">Sélectionner un patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} {p.prenom} (CIN: {p.cin})
                </option>
              ))}
            </select>
            {errors.patientId && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.patientId}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Date et Heure *
            </label>
            <input
              type="datetime-local"
              name="dateConsultation"
              value={formData.dateConsultation}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.dateConsultation
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.dateConsultation && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.dateConsultation}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Motif *
            </label>
            <textarea
              name="motif"
              rows="2"
              value={formData.motif}
              onChange={handleChange}
              placeholder="Ex: Consultation de suivi / Douleur abdominale..."
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition resize-y ${
                errors.motif
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.motif && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.motif}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Diagnostic *
            </label>
            <textarea
              name="diagnostic"
              rows="2"
              value={formData.diagnostic}
              onChange={handleChange}
              placeholder="Ex: Hypertension artérielle / Infection respiratoire..."
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition resize-y ${
                errors.diagnostic
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.diagnostic && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.diagnostic}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Prescription / Ordonnance
            </label>
            <textarea
              name="prescription"
              rows="3"
              value={formData.prescription}
              onChange={handleChange}
              placeholder="Ex: Paracétamol 1g - 3 fois par jour..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition resize-y"
            />
          </div>

          <div className="md:col-span-2 flex justify-end mt-2">
            <button
              type="submit"
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold rounded-xl shadow-lg transition duration-200 whitespace-nowrap ${
                editingId
                  ? 'bg-[#5C1D24] hover:bg-opacity-90 shadow-red-900/20'
                  : 'bg-[#C81D25] hover:bg-red-700 shadow-red-600/30'
              }`}
            >
              <Stethoscope className="w-5 h-5 shrink-0" />
              <span>
                {editingId ? "Mettre à jour la consultation" : "Enregistrer la consultation"}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Tableau des consultations */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              Historique des Consultations
            </h3>
            <p className="text-xs text-slate-500">
              Total : {filteredConsultations.length} consultation(s)
            </p>
          </div>
          <div className="w-full md:w-80 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par patient ou diagnostic..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Chargement des consultations...</div>
        ) : filteredConsultations.length === 0 ? (
          <div className="text-center py-12 text-slate-400">Aucune consultation trouvée.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="bg-[#112B48] text-white text-xs uppercase tracking-wider">
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">ID</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Patient</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Date</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Motif</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Diagnostic</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Prescription</th>
                  <th className="px-4 sm:px-6 py-4 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredConsultations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition align-middle">
                    <td className="px-4 sm:px-6 py-4 font-semibold text-slate-500 whitespace-nowrap">
                      #{item.id}
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-[#112B48] whitespace-nowrap">
                      {item.patient ? `${item.patient.nom} ${item.patient.prenom}` : 'Inconnu'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 text-xs whitespace-nowrap">
                      {item.dateConsultation ? item.dateConsultation.replace('T', ' à ') : '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 max-w-[200px] break-words">
                      {item.motif || '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-800 font-medium max-w-[220px] break-words">
                      {item.diagnostic || '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 text-xs max-w-[240px] break-words">
                      {item.prescription || '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 min-w-[180px]">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#1E6091] hover:bg-[#112B48] text-white font-medium rounded-lg text-xs shadow transition whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5 shrink-0" />
                          <span>Modifier</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-[#C81D25] font-semibold rounded-lg text-xs transition border border-red-200 whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Supprimer</span>
                        </button>
                      </div>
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

export default Consultations;