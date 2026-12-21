package com.cabinet.gestion_cabinet.repository;

import com.cabinet.gestion_cabinet.model.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FactureRepository extends JpaRepository<Facture, Long> {
    List<Facture> findByPatientId(Long patientId);
}