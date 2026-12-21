package com.cabinet.gestion_cabinet.controller;


import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.model.RendezVous;
import com.cabinet.gestion_cabinet.repository.PatientRepository;
import com.cabinet.gestion_cabinet.repository.RendezVousRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rendez-vous")
@CrossOrigin(origins = "http://localhost:5173")
public class RendezVousController {

    @Autowired
    private RendezVousRepository rendezVousRepository;

    @Autowired
    private PatientRepository patientRepository;

    @GetMapping
    public List<RendezVous> getAllRendezVous() {
        return rendezVousRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createRendezVous(@RequestBody RendezVous rendezVous) {
        try {
            // Vérifier et attacher le patient s'il est présent
            if (rendezVous.getPatient() != null && rendezVous.getPatient().getId() != null) {
                Patient patient = patientRepository.findById(rendezVous.getPatient().getId())
                        .orElseThrow(() -> new RuntimeException("Patient introuvable avec l'id : " + rendezVous.getPatient().getId()));
                rendezVous.setPatient(patient);
            }
            RendezVous savedRdv = rendezVousRepository.save(rendezVous);
            return ResponseEntity.ok(savedRdv);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur serveur : " + e.getMessage());
        }
    }
    // Modifier le statut ou les infos d'un rendez-vous
    @PutMapping("/{id}")
    public RendezVous updateRendezVous(@PathVariable Long id, @Valid @RequestBody RendezVous rdvDetails) {
        RendezVous rdv = rendezVousRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rendez-vous non trouvé"));
        
        rdv.setDateRdv(rdvDetails.getDateRdv());
        rdv.setHeureRdv(rdvDetails.getHeureRdv());
        rdv.setStatut(rdvDetails.getStatut());
        rdv.setMotif(rdvDetails.getMotif());
        if (rdvDetails.getPatient() != null && rdvDetails.getPatient().getId() != null) {
            Patient patient = patientRepository.findById(rdvDetails.getPatient().getId())
                    .orElseThrow(() -> new RuntimeException("Patient introuvable avec l'id : " + rdvDetails.getPatient().getId()));
            rdv.setPatient(patient);
        }

        return rendezVousRepository.save(rdv);
    }

    // Supprimer / Annuler un rendez-vous
    @DeleteMapping("/{id}")
    public void deleteRendezVous(@PathVariable Long id) {
        rendezVousRepository.deleteById(id);
    }
}
