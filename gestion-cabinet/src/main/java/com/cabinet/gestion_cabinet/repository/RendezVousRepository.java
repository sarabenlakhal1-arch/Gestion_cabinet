package com.cabinet.gestion_cabinet.repository;

import com.cabinet.gestion_cabinet.model.RendezVous;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface RendezVousRepository extends JpaRepository<RendezVous, Long> {
    List<RendezVous> findByDateRdv(LocalDate dateRdv);
}