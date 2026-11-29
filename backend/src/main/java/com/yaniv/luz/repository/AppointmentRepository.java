package com.yaniv.luz.repository;

import com.yaniv.luz.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    boolean existsByBusiness_IdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
        Long businessId,
        Appointment.AppointmentStatus status,
        Instant endTime,
        Instant startTime
    );

    List<Appointment> findByBusiness_IdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
        Long businessId,
        Appointment.AppointmentStatus status,
        Instant endTime,
        Instant startTime
    );

    List<Appointment> findByBusiness_IdOrderByStartTimeAsc(Long businessId);

    Optional<Appointment> findByIdAndBusiness_Id(Long appointmentId, Long businessId);
}