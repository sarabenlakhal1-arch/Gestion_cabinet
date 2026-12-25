import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search, 
  Edit3, 
  Trash2, 
  X, 
  DollarSign, 
  FileCheck
} from 'lucide-react';
import { API_URL } from '../api.js';

function Facturation() {
  const [factures, setFactures] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    patientId: '',
    montant: '',
    dateFacture: '',
    statutPaiement: 'PAYE',
    modePaiement: 'ESPECES'
  });

  const [errors, setErrors] = useState({});

  const fetchData = async () => {
    try {
      const [resFactures, resPatients] = await Promise.all([
        fetch(`${API_URL}/api/factures`),
        fetch(`${API_URL}/api/patients`)
      ]);
      
      if (resFactures.ok) {
        const dataFactures = await resFactures.json();
        setFactures(dataFactures);
      }
      if (resPatients.ok) {
        const dataPatients = await resPatients.json();
        setPatients(dataPatients);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données de facturation :', error);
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
    if (!formData.montant || isNaN(formData.montant) || parseFloat(formData.montant) <= 0) {
      newErrors.montant = "Veuillez entrer un montant valide.";
    }
    if (!formData.dateFacture) newErrors.dateFacture = "La date est obligatoire.";
    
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
      ? `${API_URL}/api/factures/${editingId}`
      : `${API_URL}/api/factures`;
    const method = isEditing ? 'PUT' : 'POST';

    const payload = {
      montant: parseFloat(formData.montant),
      dateFacture: formData.dateFacture,
      statut: formData.statutPaiement,
      modePaiement: formData.modePaiement,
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
          isEditing ? "Facture mise à jour avec succès !" : "Facture enregistrée avec succès !"
        );
        resetForm();
        fetchData();
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        const errText = await response.text();
        setErrorMessage(`Erreur lors de l'enregistrement de la facture : ${errText}`);
      }
    } catch (error) {
      console.error("Erreur :", error);
      setErrorMessage("Impossible de contacter le serveur Spring Boot.");
    }
  };

  const handleEdit = (facture) => {
    setEditingId(facture.id);
    setFormData({
      patientId: facture.patient ? facture.patient.id : '',
      montant: facture.montant || '',
      dateFacture: facture.dateFacture ? facture.dateFacture.slice(0, 10) : '',
      statutPaiement: facture.statut || 'PAYE',
      modePaiement: facture.modePaiement || 'ESPECES'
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
      montant: '',
      dateFacture: '',
      statutPaiement: 'PAYE',
      modePaiement: 'ESPECES'
    });
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) return;

    try {
      const response = await fetch(`${API_URL}/api/factures/${id}`, {
        method: 'DELETE',
      });
      if (response.ok || response.status === 204) {
        setSuccessMessage("Facture supprimée avec succès.");
        fetchData();
        setTimeout(() => setSuccessMessage(''), 4000);
      } else {
        setErrorMessage("Erreur lors de la suppression de la facture.");
      }
    } catch (error) {
      console.error("Erreur de suppression :", error);
      setErrorMessage("Erreur réseau lors de la suppression.");
    }
  };

  const filteredFactures = factures.filter((item) => {
    const term = searchTerm.toLowerCase();
    const patientName = item.patient ? `${item.patient.nom} ${item.patient.prenom}`.toLowerCase() : '';
    const mode = item.modePaiement ? item.modePaiement.toLowerCase() : '';
    return patientName.includes(term) || mode.includes(term);
  });

  const totalRecettes = factures
    .filter((f) => f.statut === 'PAYE')
    .reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0);

  return (
    <div className="space-y-6 sm:space-y-8 w-full">
      {/* En-tête / Résumé financier rapide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
              Recettes Totales (Payées)
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#112B48]">
              {totalRecettes.toFixed(2)} MAD
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
              Factures Émises
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#112B48]">
              {factures.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1E6091] flex items-center justify-center font-bold shrink-0">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
              En attente de règlement
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#C81D25]">
              {factures.filter((f) => f.statut === 'EN_ATTENTE').length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 text-[#C81D25] flex items-center justify-center font-bold shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Formulaire d'encaissement / facturation */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1E6091] to-[#C81D25]"></div>
        
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              {editingId ? "Modifier la facture" : "Établir une nouvelle facture"}
            </h3>
            <p className="text-xs text-slate-500">
              Renseignez le montant, le mode et le statut du paiement.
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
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
              Montant (MAD) *
            </label>
            <input
              type="number"
              step="0.01"
              name="montant"
              value={formData.montant}
              onChange={handleChange}
              placeholder="Ex: 300.00"
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.montant
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.montant && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.montant}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Date de facturation *
            </label>
            <input
              type="date"
              name="dateFacture"
              value={formData.dateFacture}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 text-sm transition ${
                errors.dateFacture
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#1E6091] focus:ring-blue-100'
              }`}
            />
            {errors.dateFacture && (
              <p className="text-red-500 text-xs mt-1 font-medium">{errors.dateFacture}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Mode de Paiement
            </label>
            <select
              name="modePaiement"
              value={formData.modePaiement}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            >
              <option value="ESPECES">Espèces</option>
              <option value="CARTE_BANCAIRE">Carte bancaire</option>
              <option value="CHEQUE">Chèque</option>
              <option value="VIREMENT">Virement</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Statut du Paiement
            </label>
            <select
              name="statutPaiement"
              value={formData.statutPaiement}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            >
              <option value="PAYE">Payé</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="ANNULE">Annulé</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3 flex justify-end mt-2">
            <button
              type="submit"
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold rounded-xl shadow-lg transition duration-200 whitespace-nowrap ${
                editingId
                  ? 'bg-[#5C1D24] hover:bg-opacity-90 shadow-red-900/20'
                  : 'bg-[#C81D25] hover:bg-red-700 shadow-red-600/30'
              }`}
            >
              <CreditCard className="w-5 h-5 shrink-0" />
              <span>{editingId ? "Mettre à jour la facture" : "Enregistrer la facture"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Tableau des factures */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#112B48]">
              Historique des Factures et Règlements
            </h3>
            <p className="text-xs text-slate-500">
              Total : {filteredFactures.length} facture(s)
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
              placeholder="Rechercher par patient ou mode..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E6091] text-sm transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Chargement des factures...</div>
        ) : filteredFactures.length === 0 ? (
          <div className="text-center py-12 text-slate-400">Aucune facture trouvée.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="bg-[#112B48] text-white text-xs uppercase tracking-wider">
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">ID</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Patient</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Date</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Montant</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Mode</th>
                  <th className="px-4 sm:px-6 py-4 whitespace-nowrap">Statut</th>
                  <th className="px-4 sm:px-6 py-4 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredFactures.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition align-middle">
                    <td className="px-4 sm:px-6 py-4 font-semibold text-slate-500 whitespace-nowrap">
                      #{item.id}
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-[#112B48] whitespace-nowrap">
                      {item.patient ? `${item.patient.nom} ${item.patient.prenom}` : 'Inconnu'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 text-xs whitespace-nowrap">
                      {item.dateFacture || '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 font-bold text-[#112B48] whitespace-nowrap">
                      {item.montant ? `${parseFloat(item.montant).toFixed(2)} MAD` : '—'}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 text-xs font-semibold whitespace-nowrap">
                      {item.modePaiement}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                          item.statut === 'PAYE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.statut === 'ANNULE'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.statut}
                      </span>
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

export default Facturation;