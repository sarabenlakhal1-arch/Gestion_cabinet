package com.cabinet.gestion_cabinet.service;

import com.cabinet.gestion_cabinet.model.Facture;
import com.cabinet.gestion_cabinet.model.Patient;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class FactureService {

    private static final Set<String> STATUTS_DOSSIER_VALIDES = Set.of(
            "SANS_OBJET", "EN_ATTENTE", "SOUMIS", "REMBOURSE", "REJETE"
    );

    public void appliquerCalculAssurance(Facture facture, Patient patient, Facture existante) {
        BigDecimal montant = facture.getMontant() != null
                ? BigDecimal.valueOf(facture.getMontant()).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        facture.setMontant(montant);

        LocalDate dateReference = facture.getDateFacture() != null
                ? facture.getDateFacture()
                : LocalDate.now();
        facture.setDateFacture(dateReference);

        String organisme = patient.getOrganismeAssurance() != null
                ? patient.getOrganismeAssurance().trim().toUpperCase()
                : "AUCUNE";

        boolean expiree = patient.getDateExpirationAssurance() != null
                && patient.getDateExpirationAssurance().isBefore(dateReference);

        BigDecimal tauxBrut = patient.getTauxPriseEnCharge() != null
                ? patient.getTauxPriseEnCharge()
                : BigDecimal.ZERO;

        BigDecimal tauxEffectif;
        if ("AUCUNE".equals(organisme) || expiree) {
            tauxEffectif = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else {
            if (tauxBrut.compareTo(BigDecimal.ZERO) < 0) tauxBrut = BigDecimal.ZERO;
            if (tauxBrut.compareTo(BigDecimal.valueOf(100)) > 0) tauxBrut = BigDecimal.valueOf(100);
            tauxEffectif = tauxBrut.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal partAssurance = montant
                .multiply(tauxEffectif)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal partPatient = montant.subtract(partAssurance).max(BigDecimal.ZERO);

        facture.setTauxCouvertureApplique(tauxEffectif);
        facture.setPartAssurance(partAssurance);
        facture.setPartPatient(partPatient);

        if (tauxEffectif.compareTo(BigDecimal.ZERO) == 0) {
            facture.setStatutDossierAssurance("SANS_OBJET");
        } else {
            String demande = facture.getStatutDossierAssurance();
            if (demande == null || demande.isBlank() || "SANS_OBJET".equalsIgnoreCase(demande)) {
                demande = (existante != null && !"SANS_OBJET".equalsIgnoreCase(existante.getStatutDossierAssurance()))
                        ? existante.getStatutDossierAssurance()
                        : "EN_ATTENTE";
            }
            String normalise = demande.trim().toUpperCase();
            facture.setStatutDossierAssurance(
                    STATUTS_DOSSIER_VALIDES.contains(normalise) ? normalise : "EN_ATTENTE"
            );
        }
    }

    public String normaliserStatutDossier(String statut) {
        if (statut == null) return null;
        String s = statut.trim().toUpperCase();
        return STATUTS_DOSSIER_VALIDES.contains(s) ? s : null;
    }

    public byte[] genererBordereauCsv(List<Facture> factures) {
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // BOM UTF-8 pour Excel
        sb.append("ID;Date;Patient;CIN;Organisme;N_Immatriculation;Montant_Total;Taux_%;Part_Assurance;Part_Patient;Statut_Dossier;Reference_Dossier\n");

        for (Facture f : factures) {
            Patient p = f.getPatient();
            String patientNom = p != null ? (safe(p.getNom()) + " " + safe(p.getPrenom())).trim() : "";
            String cin = p != null ? safe(p.getCin()) : "";
            String organisme = p != null ? safe(p.getOrganismeAssurance()) : "AUCUNE";
            String immat = p != null ? safe(p.getNumeroImmatriculation()) : "";

            sb.append(f.getId() != null ? f.getId() : "").append(';')
              .append(f.getDateFacture() != null ? f.getDateFacture() : "").append(';')
              .append(escapeCsv(patientNom)).append(';')
              .append(escapeCsv(cin)).append(';')
              .append(escapeCsv(organisme)).append(';')
              .append(escapeCsv(immat)).append(';')
              .append(f.getMontant() != null ? f.getMontant() : "0.00").append(';')
              .append(f.getTauxCouvertureApplique() != null ? f.getTauxCouvertureApplique() : "0.00").append(';')
              .append(f.getPartAssurance() != null ? f.getPartAssurance() : "0.00").append(';')
              .append(f.getPartPatient() != null ? f.getPartPatient() : "0.00").append(';')
              .append(escapeCsv(safe(f.getStatutDossierAssurance()))).append(';')
              .append(escapeCsv(safe(f.getReferenceDossierAssurance()))).append('\n');
        }

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String safe(String v) {
        return v == null ? "" : v;
    }

    private String escapeCsv(String v) {
        String escaped = v.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}