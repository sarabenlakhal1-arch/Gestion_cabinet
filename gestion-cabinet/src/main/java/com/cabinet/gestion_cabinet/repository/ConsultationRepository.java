package com.cabinet.gestion_cabinet.repository;

import com.cabinet.gestion_cabinet.model.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    // Permet de récupérer toutes les consultations d'un patient spécifique
    List<Consultation> findByPatientId(Long patientId);
}