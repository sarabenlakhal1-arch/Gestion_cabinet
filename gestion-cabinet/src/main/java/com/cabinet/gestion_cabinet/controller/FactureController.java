package com.cabinet.gestion_cabinet.controller;

import com.cabinet.gestion_cabinet.model.Facture;
import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.repository.FactureRepository;
import com.cabinet.gestion_cabinet.repository.PatientRepository;
import com.cabinet.gestion_cabinet.service.FactureService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/factures")
public class FactureController {

    @Autowired
    private FactureRepository factureRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private FactureService factureService;

    @GetMapping
    public List<Facture> getAllFactures() {
        return factureRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createFacture(@Valid @RequestBody Facture facture) {
        try {
            if (facture.getPatient() == null || facture.getPatient().getId() == null) {
                return ResponseEntity.badRequest().body("L'identifiant du patient est obligatoire.");
            }
            Patient patient = patientRepository.findById(facture.getPatient().getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Patient introuvable avec l'id : " + facture.getPatient().getId()
                    ));

            facture.setPatient(patient);
            appliquerCalculSurFacture(facture, patient, null);

            Facture savedFacture = factureRepository.save(facture);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedFacture);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur : " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateFacture(@PathVariable Long id, @Valid @RequestBody Facture factureDetails) {
        try {
            Facture facture = factureRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture non trouvée"));

            Patient patient = facture.getPatient();
            if (factureDetails.getPatient() != null && factureDetails.getPatient().getId() != null) {
                patient = patientRepository.findById(factureDetails.getPatient().getId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient introuvable avec l'id : " + factureDetails.getPatient().getId()
                        ));
            }

            facture.setPatient(patient);
            facture.setDateFacture(factureDetails.getDateFacture());
            facture.setMontant(factureDetails.getMontant());
            facture.setModePaiement(factureDetails.getModePaiement());
            facture.setStatut(factureDetails.getStatut());
            facture.setStatutDossierAssurance(factureDetails.getStatutDossierAssurance());
            facture.setReferenceDossierAssurance(factureDetails.getReferenceDossierAssurance());

            appliquerCalculSurFacture(facture, patient, facture);

            Facture updated = factureRepository.save(facture);
            return ResponseEntity.ok(updated);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur : " + e.getMessage());
        }
    }

    @PatchMapping("/{id}/statut-assurance")
    public ResponseEntity<?> updateStatutAssurance(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture non trouvée"));

        String statutNormalise = factureService.normaliserStatutDossier(body.get("statutDossierAssurance"));
        if (statutNormalise == null) {
            return ResponseEntity.badRequest().body("Statut dossier assurance invalide.");
        }

        facture.setStatutDossierAssurance(statutNormalise);
        if (body.containsKey("referenceDossierAssurance")) {
            facture.setReferenceDossierAssurance(body.get("referenceDossierAssurance"));
        }

        return ResponseEntity.ok(factureRepository.save(facture));
    }

    @GetMapping("/bordereau")
    public ResponseEntity<byte[]> exportBordereauCsv(
            @RequestParam(required = false) String organisme,
            @RequestParam(required = false) String mois
    ) {
        String orgFilter = (organisme != null && !organisme.isBlank() && !"TOUS".equalsIgnoreCase(organisme))
                ? organisme.trim().toUpperCase()
                : null;

        List<Facture> filtrees = factureRepository.findAll().stream()
                .filter(f -> {
                    if (orgFilter != null) {
                        String pOrg = f.getPatient() != null ? f.getPatient().getOrganismeAssurance() : null;
                        if (pOrg == null || !orgFilter.equalsIgnoreCase(pOrg.trim())) {
                            return false;
                        }
                    }
                    if (mois != null && !mois.isBlank()) {
                        if (f.getDateFacture() == null || !f.getDateFacture().toString().startsWith(mois.trim())) {
                            return false;
                        }
                    }
                    return true;
                })
                .toList();

        byte[] csvBytes = factureService.genererBordereauCsv(filtrees);
        String filename = "bordereau-" + (orgFilter != null ? orgFilter.toLowerCase() : "tous")
                + (mois != null && !mois.isBlank() ? "-" + mois : "") + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFacture(@PathVariable Long id) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture non trouvée"));
        factureRepository.delete(facture);
        return ResponseEntity.noContent().build();
    }

    private void appliquerCalculSurFacture(Facture facture, Patient patient, Facture existante) {
        BigDecimal montantBrut = facture.getMontant() != null
                ? BigDecimal.valueOf(facture.getMontant())
                : BigDecimal.ZERO;

        Facture temp = new Facture();
        temp.setMontant(montantBrut.doubleValue());
        temp.setDateFacture(facture.getDateFacture());
        temp.setStatutDossierAssurance(facture.getStatutDossierAssurance());

        // Adapter si FactureService attend BigDecimal sur facture.getMontant()
        factureService.appliquerCalculAssurance(facture, patient, existante);
        if (facture.getMontant() == null) {
            facture.setMontant(montantBrut.doubleValue());
        }
    }
}