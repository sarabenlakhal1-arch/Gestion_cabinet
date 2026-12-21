package com.cabinet.gestion_cabinet.repository;

import com.cabinet.gestion_cabinet.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    // Spring Boot génère automatiquement toutes les fonctions de base :
    // - save() pour ajouter ou modifier
    // - findAll() pour lister tous les patients
    // - findById() pour chercher par ID
    // - deleteById() pour supprimer
}