package com.cabinet.gestion_cabinet.controller;

import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.model.RendezVous;
import com.cabinet.gestion_cabinet.repository.PatientRepository;
import com.cabinet.gestion_cabinet.repository.RendezVousRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/rendez-vous")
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
    public ResponseEntity<?> createRendezVous(@Valid @RequestBody RendezVous rendezVous) {
        try {
            if (rendezVous.getPatient() == null || rendezVous.getPatient().getId() == null) {
                return ResponseEntity.badRequest().body("L'identifiant du patient est obligatoire.");
            }
            Patient patient = patientRepository.findById(rendezVous.getPatient().getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Patient introuvable avec l'id : " + rendezVous.getPatient().getId()
                    ));
            rendezVous.setPatient(patient);
            RendezVous savedRdv = rendezVousRepository.save(rendezVous);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedRdv);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur : " + e.getMessage());
        }
    }

    // Modifier le statut ou les infos d'un rendez-vous
    @PutMapping("/{id}")
    public RendezVous updateRendezVous(@PathVariable Long id, @Valid @RequestBody RendezVous rdvDetails) {
        RendezVous rdv = rendezVousRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rendez-vous non trouvé"));

        rdv.setDateRdv(rdvDetails.getDateRdv());
        rdv.setHeureRdv(rdvDetails.getHeureRdv());
        rdv.setStatut(rdvDetails.getStatut());
        rdv.setMotif(rdvDetails.getMotif());

        if (rdvDetails.getPatient() != null && rdvDetails.getPatient().getId() != null) {
            Patient patient = patientRepository.findById(rdvDetails.getPatient().getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Patient introuvable avec l'id : " + rdvDetails.getPatient().getId()
                    ));
            rdv.setPatient(patient);
        }

        return rendezVousRepository.save(rdv);
    }

    // Supprimer / Annuler un rendez-vous
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRendezVous(@PathVariable Long id) {
        RendezVous rdv = rendezVousRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rendez-vous non trouvé"));
        rendezVousRepository.delete(rdv);
        return ResponseEntity.noContent().build();
    }
}