package com.cabinet.gestion_cabinet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "factures")
public class Facture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "La date de facturation est obligatoire")
    private LocalDate dateFacture;

    @NotNull(message = "Le montant est obligatoire")
    @Min(value = 0, message = "Le montant ne peut pas être négatif")
    private Double montant;

    @NotBlank(message = "Le mode de paiement est obligatoire")
    private String modePaiement; // Ex: "Espèces", "Carte Bancaire", "Chèque", "Mutuelle"

    @NotBlank(message = "Le statut est obligatoire")
    private String statut; // Ex: "Payée", "En attente", "Annulée"

    // Relation Many-to-One : Une facture est liée à un patient
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    // Optionnel : Lier la facture à une consultation spécifique
    @OneToOne
    @JoinColumn(name = "consultation_id", nullable = true)
    private Consultation consultation;

    public Facture() {
    }

    public Facture(LocalDate dateFacture, Double montant, String modePaiement, String statut, Patient patient, Consultation consultation) {
        this.dateFacture = dateFacture;
        this.montant = montant;
        this.modePaiement = modePaiement;
        this.statut = statut;
        this.patient = patient;
        this.consultation = consultation;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDate getDateFacture() { return dateFacture; }
    public void setDateFacture(LocalDate dateFacture) { this.dateFacture = dateFacture; }
    public Double getMontant() { return montant; }
    public void setMontant(Double montant) { this.montant = montant; }
    public String getModePaiement() { return modePaiement; }
    public void setModePaiement(String modePaiement) { this.modePaiement = modePaiement; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    public Consultation getConsultation() { return consultation; }
    public void setConsultation(Consultation consultation) { this.consultation = consultation; }
}