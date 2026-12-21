package com.cabinet.gestion_cabinet.controller;

import com.cabinet.gestion_cabinet.model.Facture;
import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.repository.FactureRepository;
import com.cabinet.gestion_cabinet.repository.PatientRepository;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/factures")
@CrossOrigin(origins = "http://localhost:5173")
public class FactureController {

    @Autowired
    private FactureRepository factureRepository;

    @Autowired
    private PatientRepository patientRepository;

    @GetMapping
    public List<Facture> getAllFactures() {
        return factureRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createFacture(@RequestBody Facture facture) {
        try {
            if (facture.getPatient() != null && facture.getPatient().getId() != null) {
                Patient patient = patientRepository.findById(facture.getPatient().getId())
                        .orElseThrow(() -> new RuntimeException("Patient introuvable avec l'id : " + facture.getPatient().getId()));
                facture.setPatient(patient);
            }
            Facture savedFacture = factureRepository.save(facture);
            return ResponseEntity.ok(savedFacture);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur serveur : " + e.getMessage());
        }
    }
    // Modifier une facture
    @PutMapping("/{id}")
    public Facture updateFacture(@PathVariable Long id, @Valid @RequestBody Facture factureDetails) {
        Facture facture = factureRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Facture non trouvée"));
        
        facture.setDateFacture(factureDetails.getDateFacture());
        facture.setMontant(factureDetails.getMontant());
        facture.setModePaiement(factureDetails.getModePaiement());
        facture.setStatut(factureDetails.getStatut());
        if (factureDetails.getPatient() != null && factureDetails.getPatient().getId() != null) {
            Patient patient = patientRepository.findById(factureDetails.getPatient().getId())
                    .orElseThrow(() -> new RuntimeException("Patient introuvable avec l'id : " + factureDetails.getPatient().getId()));
            facture.setPatient(patient);
        }

        return factureRepository.save(facture);
    }

    // Supprimer une facture
    @DeleteMapping("/{id}")
    public void deleteFacture(@PathVariable Long id) {
        factureRepository.deleteById(id);
    }
}
