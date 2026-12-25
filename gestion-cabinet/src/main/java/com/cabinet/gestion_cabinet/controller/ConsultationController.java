package com.cabinet.gestion_cabinet.controller;

import com.cabinet.gestion_cabinet.model.Consultation;
import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.repository.ConsultationRepository;
import com.cabinet.gestion_cabinet.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    @Autowired
    private ConsultationRepository consultationRepository;

    @Autowired
    private PatientRepository patientRepository;

    @GetMapping
    public List<Consultation> getAllConsultations() {
        return consultationRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createConsultation(@RequestBody Consultation consultation) {
        try {
            if (consultation.getPatient() == null || consultation.getPatient().getId() == null) {
                return ResponseEntity.badRequest().body("L'identifiant du patient est obligatoire.");
            }
            Patient patient = patientRepository.findById(consultation.getPatient().getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Patient introuvable avec l'id : " + consultation.getPatient().getId()
                    ));
            consultation.setPatient(patient);
            Consultation savedConsultation = consultationRepository.save(consultation);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedConsultation);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur : " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Consultation> getConsultationById(@PathVariable Long id) {
        Consultation consultation = consultationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Consultation non trouvée avec l'id : " + id
                ));
        return ResponseEntity.ok(consultation);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateConsultation(@PathVariable Long id, @RequestBody Consultation details) {
        try {
            Consultation consultation = consultationRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Consultation non trouvée avec l'id : " + id
                    ));

            consultation.setDateConsultation(details.getDateConsultation());
            consultation.setMotif(details.getMotif());
            consultation.setDiagnostic(details.getDiagnostic());
            consultation.setPrescription(details.getPrescription());

            if (details.getPatient() != null && details.getPatient().getId() != null) {
                Patient patient = patientRepository.findById(details.getPatient().getId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient introuvable avec l'id : " + details.getPatient().getId()
                        ));
                consultation.setPatient(patient);
            }

            Consultation updated = consultationRepository.save(consultation);
            return ResponseEntity.ok(updated);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur : " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteConsultation(@PathVariable Long id) {
        Consultation consultation = consultationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Consultation non trouvée avec l'id : " + id
                ));

        consultationRepository.delete(consultation);
        return ResponseEntity.noContent().build();
    }
}