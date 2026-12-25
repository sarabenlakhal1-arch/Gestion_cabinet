package com.cabinet.gestion_cabinet.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le nom est obligatoire")
    @Pattern(regexp = "^[a-zA-ZÀ-ÿ\\s'-]+$", message = "Le nom ne doit contenir que des lettres")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Pattern(regexp = "^[a-zA-ZÀ-ÿ\\s'-]+$", message = "Le prénom ne doit contenir que des lettres")
    private String prenom;

    @NotBlank(message = "La CIN est obligatoire")
    @Pattern(regexp = "^[a-zA-Z0-9]+$", message = "La CIN ne doit pas contenir de caractères spéciaux")
    private String cin;

    @Pattern(regexp = "^$|^[0-9+\\s-]{8,15}$", message = "Le téléphone doit être valide")
    private String telephone;

    private String adresse;

    // --- Fiche Assurance / Mutuelle ---
    @Column(nullable = false)
    @Pattern(
        regexp = "^(AUCUNE|CNSS|CNOPS|MUTUELLE_PRIVEE)$",
        message = "Organisme d'assurance invalide"
    )
    private String organismeAssurance = "AUCUNE";

    @Size(max = 50, message = "Le numéro d'immatriculation est trop long")
    private String numeroImmatriculation;

    @Column(precision = 5, scale = 2, nullable = false)
    @DecimalMin(value = "0.00", message = "Le taux ne peut pas être négatif")
    @DecimalMax(value = "100.00", message = "Le taux ne peut pas dépasser 100 %")
    private BigDecimal tauxPriseEnCharge = BigDecimal.ZERO;

    private LocalDate dateExpirationAssurance;

    public Patient() {
    }

    public Patient(String nom, String prenom, String cin, String telephone, String adresse) {
        this.nom = nom;
        this.prenom = prenom;
        this.cin = cin;
        this.telephone = telephone;
        this.adresse = adresse;
    }

    public Patient(
            String nom,
            String prenom,
            String cin,
            String telephone,
            String adresse,
            String organismeAssurance,
            String numeroImmatriculation,
            BigDecimal tauxPriseEnCharge,
            LocalDate dateExpirationAssurance
    ) {
        this.nom = nom;
        this.prenom = prenom;
        this.cin = cin;
        this.telephone = telephone;
        this.adresse = adresse;
        this.organismeAssurance = organismeAssurance;
        this.numeroImmatriculation = numeroImmatriculation;
        this.tauxPriseEnCharge = tauxPriseEnCharge;
        this.dateExpirationAssurance = dateExpirationAssurance;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }

    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }

    public String getOrganismeAssurance() { return organismeAssurance; }
    public void setOrganismeAssurance(String organismeAssurance) { this.organismeAssurance = organismeAssurance; }

    public String getNumeroImmatriculation() { return numeroImmatriculation; }
    public void setNumeroImmatriculation(String numeroImmatriculation) { this.numeroImmatriculation = numeroImmatriculation; }

    public BigDecimal getTauxPriseEnCharge() { return tauxPriseEnCharge; }
    public void setTauxPriseEnCharge(BigDecimal tauxPriseEnCharge) { this.tauxPriseEnCharge = tauxPriseEnCharge; }

    public LocalDate getDateExpirationAssurance() { return dateExpirationAssurance; }
    public void setDateExpirationAssurance(LocalDate dateExpirationAssurance) { this.dateExpirationAssurance = dateExpirationAssurance; }
}