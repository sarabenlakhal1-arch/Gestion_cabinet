package com.cabinet.gestion_cabinet.controller;

import com.cabinet.gestion_cabinet.model.Patient;
import com.cabinet.gestion_cabinet.repository.PatientRepository;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "http://localhost:5173")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    // 1. Obtenir la liste de tous les patients
    @GetMapping
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    // 2. Ajouter un nouveau patient
    @PostMapping
    public Patient createPatient(@Valid @RequestBody Patient patient) {
        return patientRepository.save(patient);
    }

    // 3. Supprimer un patient par son ID (DELETE http://localhost:8080/api/patients/{id})
    @DeleteMapping("/{id}")
    public void deletePatient(@PathVariable Long id) {
        patientRepository.deleteById(id);
    }

    // Dans PatientController.java

    // 4. Modifier un patient existant par son ID
    @PutMapping("/{id}")
    public Patient updatePatient(@PathVariable Long id, @Valid @RequestBody Patient patientDetails) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient non trouvé avec l'id : " + id));

                patient.setNom(patientDetails.getNom());
                patient.setPrenom(patientDetails.getPrenom());
                patient.setCin(patientDetails.getCin());
                patient.setTelephone(patientDetails.getTelephone());
                patient.setAdresse(patientDetails.getAdresse());

                return patientRepository.save(patient);
}
}