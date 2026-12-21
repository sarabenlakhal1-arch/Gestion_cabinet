package com.cabinet.gestion_cabinet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "consultations")
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "La date de consultation est obligatoire")
    private LocalDate dateConsultation;

    @NotBlank(message = "Le motif est obligatoire")
    private String motif;

    private String diagnostic;
    private String prescription; // Ordonnance ou médicaments

    // Relation Many-to-One : Plusieurs consultations pour un seul patient
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    public Consultation() {
    }

    public Consultation(LocalDate dateConsultation, String motif, String diagnostic, String prescription, Patient patient) {
        this.dateConsultation = dateConsultation;
        this.motif = motif;
        this.diagnostic = diagnostic;
        this.prescription = prescription;
        this.patient = patient;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDate getDateConsultation() { return dateConsultation; }
    public void setDateConsultation(LocalDate dateConsultation) { this.dateConsultation = dateConsultation; }
    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }
    public String getDiagnostic() { return diagnostic; }
    public void setDiagnostic(String diagnostic) { this.diagnostic = diagnostic; }
    public String getPrescription() { return prescription; }
    public void setPrescription(String prescription) { this.prescription = prescription; }
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
}