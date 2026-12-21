import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Search, 
  Edit3, 
  Trash2, 
  X 
} from 'lucide-react';

function RendezVous() {
  const [rendezVousList, setRendezVousList] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    patientId: '',
    dateRdv: '',
    motif: '',
    statut: 'PLANIFIE'
  });

  const [errors, setErrors] = useState({});

  const fetchData = async () => {
    try {
      const [resRdv, resPatients] = await Promise.all([
        fetch('http://localhost:8081/api/rendez-vous'),
        fetch('http://localhost:8081/api/patients')
      ]);
      
      if (resRdv.ok) {
        const dataRdv = await resRdv.json();
        setRendezVousList(dataRdv);
      }
      if (resPatients.ok) {
        const dataPatients = await resPatients.json();
        setPatients(dataPatients);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rendez-vous :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.patientId) newErrors.patientId = "Veuillez sélectionner un patient.";
    if (!formData.dateRdv) newErrors.dateRdv = "La date et l'heure sont obligatoires.";
    if (!formData.motif.trim()) newErrors.motif = "Le motif est obligatoire.";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const isEditing = editingId !== null;
    const url = isEditing
      ? `http://localhost:8081/api/rendez-vous/${editingId}`
      : 'http://localhost:8081/api/rendez-vous';
    const method = isEditing ? 'PUT' : 'POST';

    const [dateRdv, heureRdv] = formData.dateRdv.split('T');
    const payload = {
      dateRdv,
      heureRdv,
      motif: formData.motif,
      statut: formData.statut,
      patient: { id: parseInt(formData.patientId) }
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        resetForm();
        fetchData();
      } else {
        const errorMessage = await response.text();
        alert(`Erreur lors de l'enregistrement du rendez-vous : ${errorMessage}`);
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Impossible de contacter le serveur Spring Boot.");
    }
  };

  const handleEdit = (rdv) => {
    setEditingId(rdv.id);
    setFormData({
      patientId: rdv.patient ? rdv.patient.id : '',
      dateRdv: rdv.dateRdv && rdv.heureRdv ? `${rdv.dateRdv}T${rdv.heureRdv.slice(0, 5)}` : '',
      motif: rdv.motif || '',
      statut: rdv.statut || 'PLANIFIE'
    });
    setErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ patientId: '', dateRdv: '', motif: '', statut: 'PLANIFIE' });
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce rendez-vous ?")) {
      try {
        const response = await fetch(`http://localhost:8081/api/rendez-vous/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) fetchData();
      } catch (error) {
        console.error("Erreur de suppression :", error);
      }
    }
  };

  const filteredRdv = rendezVousList.filter((item) => {
    const term = searchTerm.toLowerCase();
    const patientName = item.patient ? `${item.patient.nom} ${item.patient.prenom}`.toLowerCase() : '';
    const motif = item.motif ? item.motif.toLowerCase() : '';
    return patientName.includes(term) || motif.includes(term);
  });

  return (
    <div className="space-y-8">
      {/* Formulaire de planification */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1E6091] to-[#C81D25]"></div>
        
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              {editingId ? "Modifier le rendez-vous" : "Planifier un nouveau rendez-vous"}
            </h3>
            <p className="text-xs text-slate-500">Remplissez les informations de la consultation planifiée.</p>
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Patient *</label>
            <select
              name="patientId"
              value={formData.patientId}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.patientId ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            >
              <option value="">Sélectionner un patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom} {p.prenom}
                </option>
              ))}
            </select>
            {errors.patientId && <p className="text-red-500 text-xs mt-1 font-medium">{errors.patientId}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Date et Heure *</label>
            <input
              type="datetime-local"
              name="dateRdv"
              value={formData.dateRdv}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.dateRdv ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.dateRdv && <p className="text-red-500 text-xs mt-1 font-medium">{errors.dateRdv}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Motif *</label>
            <input
              type="text"
              name="motif"
              value={formData.motif}
              onChange={handleChange}
              placeholder="Ex: Consultation générale"
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.motif ? 'border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.motif && <p className="text-red-500 text-xs mt-1 font-medium">{errors.motif}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Statut</label>
            <select
              name="statut"
              value={formData.statut}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            >
              <option value="PLANIFIE">Planifié</option>
              <option value="CONFIRME">Confirmé</option>
              <option value="ANNULE">Annulé</option>
              <option value="TERMINE">Terminé</option>
            </select>
          </div>

          <div className="lg:col-span-4 flex justify-end mt-2">
            <button
              type="submit"
              className={`flex items-center space-x-2 px-6 py-3 text-white font-semibold rounded-xl shadow-lg transition duration-200 ${
                editingId ? 'bg-[#5C1D24] hover:bg-opacity-90 shadow-red-900/20' : 'bg-[#C81D25] hover:bg-red-700 shadow-red-600/30'
              }`}
            >
              <CalendarIcon className="w-5 h-5" />
              <span>{editingId ? "Mettre à jour le rendez-vous" : "Planifier le rendez-vous"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Tableau des rendez-vous */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              Liste des Rendez-vous
            </h3>
            <p className="text-xs text-slate-500">Total : {filteredRdv.length} rendez-vous</p>
          </div>
          <div className="w-full md:w-80 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par patient ou motif..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Chargement des rendez-vous...</div>
        ) : filteredRdv.length === 0 ? (
        <div className="text-center py-12 text-slate-400">Aucun rendez-vous trouvé.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#112B48] text-white text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Date et Heure</th>
                  <th className="px-6 py-4">Motif</th>
                  <th className="px-6 py-4">Statut</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredRdv.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-semibold text-slate-500">#{item.id}</td>
                    <td className="px-6 py-4 font-bold text-[#112B48]">
                      {item.patient ? `${item.patient.nom} ${item.patient.prenom}` : 'Inconnu'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-xs">
                      {item.dateRdv ? `${item.dateRdv} à ${item.heureRdv ? item.heureRdv.slice(0, 5) : ''}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-slate-800 font-medium">{item.motif}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                        item.statut === 'CONFIRME' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        item.statut === 'ANNULE' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {item.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#1E6091] hover:bg-[#112B48] text-white font-medium rounded-lg text-xs shadow transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modifier</span>
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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

export default RendezVous;
